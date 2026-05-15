"use client";

import { useEffect, useMemo } from "react";
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import type { Feature, MultiPolygon, Polygon } from "geojson";

import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

import type { POI } from "@/domain/poi/types";
import { weatherCodeKind, weatherCodeToDescription } from "@/services/weather/utils/weatherCodes";
import {
  getWeatherSeverity,
  isRainExpected,
} from "@/services/weather/utils/weatherHelpers";

function FitBounds({
  bounds,
}: {
  bounds: [[number, number], [number, number]];
}) {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(bounds, { padding: [28, 28], maxZoom: 10 });
  }, [map, bounds]);
  return null;
}

function InvalidateMapSize() {
  const map = useMap();
  useEffect(() => {
    const id = requestAnimationFrame(() => map.invalidateSize());
    return () => cancelAnimationFrame(id);
  }, [map]);
  return null;
}

function weatherEmoji(code: number): string {
  switch (weatherCodeKind(code)) {
    case "clear":
      return "☀️";
    case "cloudy":
      return "⛅";
    case "fog":
      return "🌫";
    case "drizzle":
      return "🌦";
    case "rain":
      return "🌧";
    case "snow":
      return "❄️";
    case "storm":
      return "⛈";
    default:
      return "🌤";
  }
}

function poiMarkerPathOptions(poi: POI, hl: boolean) {
  const w = poi.dynamicContext?.weather;
  const base =
    hl ?
      { color: "#b45309" as const, weight: 3, fillColor: "#fbbf24", fillOpacity: 0.95 }
    : { color: "#1b4332" as const, weight: 2, fillColor: "#40916c", fillOpacity: 0.95 };

  if (!w) return base;

  const sev = getWeatherSeverity(w);
  if (sev === "unknown") return base;

  const weight = hl ? 3 : 2;
  if (sev === "ideal") {
    return {
      color: "#166534",
      weight,
      fillColor: "#4ade80",
      fillOpacity: 0.95,
    };
  }
  if (sev === "mixed") {
    return {
      color: "#a16207",
      weight,
      fillColor: "#facc15",
      fillOpacity: 0.95,
    };
  }
  return {
    color: "#991b1b",
    weight,
    fillColor: "#f87171",
    fillOpacity: 0.95,
  };
}

export type ExploreMapProps = {
  boundary: Feature<Polygon | MultiPolygon> | null;
  leafletBounds: [[number, number], [number, number]] | null;
  mapCenter: [number, number];
  displayPois: POI[];
  highlightIds: Set<string>;
  onSelectPoi: (poi: POI) => void;
  userLocationMarker?: { lat: number; lng: number } | null;
  weatherLoading?: boolean;
};

export function ExploreMap({
  boundary,
  leafletBounds,
  mapCenter,
  displayPois,
  highlightIds,
  onSelectPoi,
  userLocationMarker,
  weatherLoading = false,
}: ExploreMapProps) {
  const boundsKey = useMemo(
    () => (leafletBounds ? JSON.stringify(leafletBounds) : ""),
    [leafletBounds],
  );

  return (
    <div className="relative h-[min(58vh,560px)] w-full overflow-hidden rounded-xl border border-border/70 bg-muted/20 shadow-inner">
      <MapContainer
        center={mapCenter}
        zoom={leafletBounds ? 9 : 7}
        className="isolate z-0 h-full w-full [&_.leaflet-control-attribution]:bg-background/90 [&_.leaflet-control-attribution]:text-xs"
        scrollWheelZoom
        aria-label="Weekend map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <InvalidateMapSize />
        {leafletBounds ? (
          <FitBounds key={boundsKey} bounds={leafletBounds} />
        ) : null}
        {boundary ? (
          <GeoJSON
            data={boundary}
            style={{
              color: "#2f6f4f",
              weight: 2,
              fillColor: "#52b788",
              fillOpacity: 0.12,
            }}
          />
        ) : null}
        <MarkerClusterGroup chunkedLoading spiderfyOnMaxZoom>
          {displayPois.map((poi) => {
            const hl = highlightIds.has(poi.id);
            const w = poi.dynamicContext?.weather;
            return (
              <CircleMarker
                key={poi.id}
                center={[poi.lat, poi.lng]}
                radius={hl ? 11 : 8}
                pathOptions={poiMarkerPathOptions(poi, hl)}
                eventHandlers={{
                  click: () => {
                    onSelectPoi(poi);
                  },
                }}
              >
                <Popup>
                  <div className="min-w-[10rem] text-sm">
                    <p className="font-medium">
                      {w ?
                        `${weatherEmoji(w.current.weatherCode)} `
                      : null}
                      <span>{poi.name}</span>
                    </p>
                    {w ?
                      <>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {Math.round(w.current.temperature)}°C ·{" "}
                          {weatherCodeToDescription(w.current.weatherCode)}
                          {w.forecast?.[1] ?
                            <>
                              {" · "}
                              tomorrow {Math.round(w.forecast[1].tempMin)}–
                              {Math.round(w.forecast[1].tempMax)}°C
                            </>
                          : null}
                        </p>
                        <p className="mt-1 text-xs">
                          {isRainExpected(w) ?
                            <span className="text-sky-800 dark:text-sky-200">
                              💧 Rain likely
                            </span>
                          : <span className="text-muted-foreground">No strong rain signal</span>}
                          {w.weatherScore != null ?
                            <span className="text-muted-foreground">
                              {" · "}
                              score {w.weatherScore}/100
                            </span>
                          : null}
                        </p>
                      </>
                    : <p className="mt-0.5 text-xs text-muted-foreground">
                        Weather loading…
                      </p>}
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MarkerClusterGroup>
        {userLocationMarker ? (
          <CircleMarker
            center={[userLocationMarker.lat, userLocationMarker.lng]}
            radius={7}
            pathOptions={{
              color: "#2563eb",
              weight: 2,
              fillColor: "#93c5fd",
              fillOpacity: 1,
            }}
          >
            <Popup>Your location (approx.)</Popup>
          </CircleMarker>
        ) : null}
      </MapContainer>
      {weatherLoading && displayPois.length > 0 ?
        <div className="pointer-events-none absolute bottom-12 right-2 z-[500] rounded-md border border-border/80 bg-background/95 px-2 py-1 text-xs text-muted-foreground shadow">
          Live weather…
        </div>
      : null}
    </div>
  );
}
