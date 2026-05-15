"use client";

import bbox from "@turf/bbox";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { VoivodeshipSelectDialog } from "@/components/geo/VoivodeshipSelectDialog";
import { AppHeader } from "@/components/layout/AppHeader";
import { FilterSidebar } from "@/components/layout/FilterSidebar";
import { ExploreMap } from "@/components/map/ExploreMap";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { PoiCard, distanceFromRefKm } from "@/components/poi/PoiCard";
import type { Event, EventCategory } from "@/domain/events/types";
import { enrichPoisWithEvents } from "@/domain/events/enrichment";
import type { PoiCategory } from "@/domain/categories/types";
import { runFilterEngine } from "@/domain/filters/engine";
import { applyResultPolicy } from "@/domain/filters/resultPolicy";
import {
  createDefaultFilterState,
  type EventTimeFilter,
  type FilterState,
} from "@/domain/filters/types";
import type { POI } from "@/domain/poi/types";
import {
  getVoivodeshipById,
  isVoivodeshipId,
  type VoivodeshipId,
} from "@/domain/poi/voivodeships";
import {
  findVoivodeshipFeatureById,
  resolveVoivodeship,
  turfBBoxToLeafletBounds,
} from "@/lib/geo/resolveVoivodeship";
import {
  getCurrentPosition,
  readStoredVoivodeshipId,
  writeStoredVoivodeshipId,
} from "@/lib/geo/geolocation";
import { loadPolandVoivodeshipsGeoJson } from "@/lib/geo/voivodeshipGeo";
import type { SearchPlan } from "@/services/ai/types";
import { batchLoadWeather } from "@/services/weather/weatherService";
import type { WeatherContext } from "@/domain/weather/types";
import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";

export function HomeExplorer() {
  const [loadError, setLoadError] = useState<string | null>(null);
  const [collection, setCollection] =
    useState<FeatureCollection<Polygon | MultiPolygon> | null>(null);
  const [activeVoivodeshipId, setActiveVoivodeshipId] =
    useState<VoivodeshipId | null>(null);
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [showVoiDialog, setShowVoiDialog] = useState(false);
  const [pois, setPois] = useState<POI[]>([]);
  const [regionEvents, setRegionEvents] = useState<Event[]>([]);
  const [filterState, setFilterState] = useState<FilterState>(() =>
    createDefaultFilterState(null),
  );
  const [selectedPoi, setSelectedPoi] = useState<POI | null>(null);
  const [highlightIds, setHighlightIds] = useState(() => new Set<string>());
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [weatherByPoiId, setWeatherByPoiId] = useState<
    Record<string, WeatherContext | null>
  >({});
  const [weatherLoading, setWeatherLoading] = useState(false);
  const prevVoivodeshipIdRef = useRef<VoivodeshipId | null>(null);
  const weatherByPoiIdRef = useRef(weatherByPoiId);
  weatherByPoiIdRef.current = weatherByPoiId;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const col = await loadPolandVoivodeshipsGeoJson();
        if (cancelled) return;
        setCollection(col);
        try {
          const pos = await getCurrentPosition();
          const hit = resolveVoivodeship(pos.lng, pos.lat, col);
          if (hit) {
            if (!cancelled) {
              setUserLocation(pos);
              setActiveVoivodeshipId(hit.voivodeshipId);
              writeStoredVoivodeshipId(hit.voivodeshipId);
            }
            return;
          }
        } catch {
          /* geolocation denied or timeout */
        }
        const stored = readStoredVoivodeshipId();
        if (stored && isVoivodeshipId(stored)) {
          if (!cancelled) setActiveVoivodeshipId(stored);
          return;
        }
        if (!cancelled) setShowVoiDialog(true);
      } catch (e) {
        if (!cancelled) {
          setLoadError(
            e instanceof Error ? e.message : "Failed to load map data.",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!activeVoivodeshipId) return;
    setFilterState((prev) => {
      if (prev.voivodeshipId === activeVoivodeshipId) return prev;
      return {
        ...prev,
        voivodeshipId: activeVoivodeshipId,
        aiPlan: null,
      };
    });
    const prevV = prevVoivodeshipIdRef.current;
    if (prevV !== null && prevV !== activeVoivodeshipId) {
      setHighlightIds(new Set());
      setAiExplanation(null);
    }
    prevVoivodeshipIdRef.current = activeVoivodeshipId;
  }, [activeVoivodeshipId]);

  useEffect(() => {
    setWeatherByPoiId({});
  }, [activeVoivodeshipId]);

  useEffect(() => {
    if (!activeVoivodeshipId) return;
    let cancelled = false;
    fetch(`/api/pois?voivodeship=${encodeURIComponent(activeVoivodeshipId)}`)
      .then((r) => r.json())
      .then((d: { pois?: POI[] }) => {
        if (!cancelled) setPois(d.pois ?? []);
      })
      .catch(() => {
        if (!cancelled) setPois([]);
      });
    return () => {
      cancelled = true;
    };
  }, [activeVoivodeshipId]);

  useEffect(() => {
    if (!activeVoivodeshipId) return;
    let cancelled = false;
    fetch(`/api/events?voivodeship=${encodeURIComponent(activeVoivodeshipId)}`)
      .then((r) => r.json())
      .then((d: { events?: Event[] }) => {
        if (!cancelled) setRegionEvents(d.events ?? []);
      })
      .catch(() => {
        if (!cancelled) setRegionEvents([]);
      });
    return () => {
      cancelled = true;
    };
  }, [activeVoivodeshipId]);

  const enrichedPois = useMemo(
    () => enrichPoisWithEvents(pois, regionEvents),
    [pois, regionEvents],
  );

  const mergedWithWeather = useMemo(() => {
    return enrichedPois.map((p) => {
      const w = weatherByPoiId[p.id];
      if (w == null) return p;
      return {
        ...p,
        dynamicContext: {
          ...p.dynamicContext,
          weather: w,
        },
      };
    });
  }, [enrichedPois, weatherByPoiId]);

  const mapDerived = useMemo(() => {
    if (!collection || !activeVoivodeshipId) return null;
    const f = findVoivodeshipFeatureById(collection, activeVoivodeshipId);
    if (!f) return null;
    const b = bbox(f);
    const bboxTuple = [b[0], b[1], b[2], b[3]] as [
      number,
      number,
      number,
      number,
    ];
    return {
      boundary: f,
      leafletBounds: turfBBoxToLeafletBounds(bboxTuple),
    };
  }, [collection, activeVoivodeshipId]);

  const { filtered, meta } = useMemo(
    () => runFilterEngine(mergedWithWeather, filterState),
    [mergedWithWeather, filterState],
  );

  const policy = useMemo(
    () =>
      applyResultPolicy(filtered, {
        matchedPoiIds: filterState.aiPlan?.matchedPoiIds,
      }),
    [filtered, filterState.aiPlan?.matchedPoiIds],
  );

  const poisForWeatherLoad = policy.displayPois;

  const weatherTargetSignature = useMemo(
    () => poisForWeatherLoad.map((p) => p.id).sort().join("|"),
    [poisForWeatherLoad],
  );

  useEffect(() => {
    const list = poisForWeatherLoad;
    if (!list.length) {
      setWeatherLoading(false);
      return;
    }

    const toFetch = list.filter((p) => !(p.id in weatherByPoiIdRef.current));
    if (!toFetch.length) {
      setWeatherLoading(false);
      return;
    }

    const ac = new AbortController();
    setWeatherLoading(true);

    batchLoadWeather(toFetch, { concurrency: 4, signal: ac.signal })
      .then((map) => {
        setWeatherByPoiId((prev) => {
          const next = { ...prev };
          for (const p of toFetch) {
            next[p.id] = map.get(p.id) ?? null;
          }
          return next;
        });
      })
      .catch(() => {
        setWeatherByPoiId((prev) => {
          const next = { ...prev };
          for (const p of toFetch) {
            if (!(p.id in next)) next[p.id] = null;
          }
          return next;
        });
      })
      .finally(() => setWeatherLoading(false));

    return () => ac.abort();
  }, [weatherTargetSignature, activeVoivodeshipId]);

  const mapCenter: [number, number] = useMemo(
    () =>
      userLocation
        ? [userLocation.lat, userLocation.lng]
        : [51.1079, 17.0385],
    [userLocation],
  );

  const voivLabel = activeVoivodeshipId
    ? getVoivodeshipById(activeVoivodeshipId)?.nameEn ?? activeVoivodeshipId
    : "Choose a region…";

  const onToggleCategory = useCallback((id: PoiCategory, checked: boolean) => {
    setFilterState((prev) => ({
      ...prev,
      enabledCategories: { ...prev.enabledCategories, [id]: checked },
    }));
  }, []);

  const onToggleEventCategory = useCallback(
    (id: EventCategory, checked: boolean) => {
      setFilterState((prev) => ({
        ...prev,
        enabledEventCategories: {
          ...prev.enabledEventCategories,
          [id]: checked,
        },
      }));
    },
    [],
  );

  const onEventTimeFilter = useCallback((v: EventTimeFilter) => {
    setFilterState((prev) => ({ ...prev, eventTimeFilter: v }));
  }, []);

  const onFilterQueryChange = useCallback((value: string) => {
    setFilterState((prev) => ({ ...prev, searchText: value }));
  }, []);

  const onSelectPoi = useCallback((poi: POI) => {
    setSelectedPoi(poi);
  }, []);

  const runAiFromPlan = useCallback(
    (plan: SearchPlan | null | undefined, explanation: string | null) => {
      setAiExplanation(explanation);
      setFilterState((prev) => {
        const next: FilterState = {
          ...prev,
          aiPlan: plan ?? null,
        };
        const { filtered: f2 } = runFilterEngine(mergedWithWeather, next);
        const matched = plan?.matchedPoiIds;
        const inFiltered = new Set(f2.map((p) => p.id));
        const nextHighlight =
          matched?.length ?
            matched.filter((id) => inFiltered.has(id)).slice(0, 8)
          : f2.slice(0, 8).map((p) => p.id);
        setHighlightIds(new Set(nextHighlight));
        return next;
      });
    },
    [mergedWithWeather],
  );

  const handleAiSearch = useCallback(async () => {
    const prompt = filterState.searchText.trim();
    if (!activeVoivodeshipId || !prompt) return;
    setAiBusy(true);
    try {
      const res = await fetch("/api/ai/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          voivodeshipId: activeVoivodeshipId,
        }),
      });
      if (!res.ok) {
        setAiExplanation("Search failed. Try again.");
        return;
      }
      const data = (await res.json()) as {
        explanation?: string;
        plan?: SearchPlan;
      };
      runAiFromPlan(data.plan, data.explanation ?? null);
    } finally {
      setAiBusy(false);
    }
  }, [activeVoivodeshipId, filterState.searchText, runAiFromPlan]);

  const onClearAi = useCallback(() => {
    setFilterState((prev) => ({ ...prev, aiPlan: null }));
    setHighlightIds(new Set());
    setAiExplanation(null);
  }, []);

  const onVoivodeshipPicked = useCallback((id: VoivodeshipId) => {
    writeStoredVoivodeshipId(id);
    setActiveVoivodeshipId(id);
  }, []);

  if (loadError) {
    return (
      <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-sm text-destructive">
        {loadError}
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="rounded-xl border border-border/60 bg-muted/30 p-8 text-center text-sm text-muted-foreground">
        Loading map data…
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 pb-10">
      <AppHeader
        voivodeshipLabel={voivLabel}
        filterQuery={filterState.searchText}
        onFilterQueryChange={onFilterQueryChange}
        onSearch={handleAiSearch}
        aiBusy={aiBusy}
        aiExplanation={aiExplanation}
        onClearAi={onClearAi}
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(220px,260px)_1fr]">
        <FilterSidebar
          filterState={filterState}
          filteredCount={meta.filteredCount}
          onToggleCategory={onToggleCategory}
          onToggleEventCategory={onToggleEventCategory}
          onEventTimeFilter={onEventTimeFilter}
        />
        <div className="flex min-w-0 flex-col gap-2">
          <ExploreMap
            boundary={mapDerived?.boundary ?? null}
            leafletBounds={mapDerived?.leafletBounds ?? null}
            mapCenter={mapCenter}
            displayPois={policy.displayPois}
            highlightIds={highlightIds}
            onSelectPoi={onSelectPoi}
            userLocationMarker={userLocation}
            weatherLoading={weatherLoading}
          />
          <p className="text-xs text-muted-foreground">
            {meta.activeAiPlan?.matchedPoiIds?.length ?
              "Mock AI ranked these spots from tags and scores — Clear AI to see everything again."
            : "Places are clustered when zoomed out — zoom in to expand. Events show when you open a place."}
          </p>
        </div>
      </div>

      <VoivodeshipSelectDialog
        open={showVoiDialog}
        onOpenChange={setShowVoiDialog}
        onSelect={onVoivodeshipPicked}
      />

      <Drawer
        open={!!selectedPoi}
        onOpenChange={(o) => {
          if (!o) setSelectedPoi(null);
        }}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Place details</DrawerTitle>
          </DrawerHeader>
          {selectedPoi ? (
            <PoiCard
              poi={selectedPoi}
              distanceKm={distanceFromRefKm(selectedPoi, userLocation)}
              weatherLoading={
                weatherLoading && !selectedPoi.dynamicContext?.weather
              }
            />
          ) : null}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
