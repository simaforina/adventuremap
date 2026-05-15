import type { POI } from "@/domain/poi/types";

import {
  isHappeningThisWeekend,
  isHappeningToday,
} from "@/domain/events/helpers";
import type { EventCategory } from "@/domain/events/types";

import { EVENT_CATEGORY_REGISTRY } from "./eventCategories";
import { parseEventSearchIntent } from "./eventIntent";
import type { FilterMeta, FilterState } from "./types";
import { parseWeatherSearchIntent } from "./weatherIntent";
import {
  isGoodLakeWeather,
  isRainExpected,
} from "@/services/weather/utils/weatherHelpers";

function normalize(s: string): string {
  return s.trim().toLowerCase();
}

function poiMatchesWeatherIntent(poi: POI, intent: ReturnType<typeof parseWeatherSearchIntent>): boolean {
  const active =
    intent.wantsGoodWeather ||
    intent.wantsNoRain ||
    intent.wantsIdealLakeWeather ||
    intent.wantsWellnessRainyMood;
  if (!active) return true;

  const w = poi.dynamicContext?.weather;

  if (intent.wantsIdealLakeWeather) {
    if (poi.category !== "lake") return false;
    if (w && !isGoodLakeWeather(w)) return false;
  }

  if (intent.wantsWellnessRainyMood) {
    if (poi.category !== "wellness") return false;
    if (w && !isRainExpected(w)) return false;
  }

  if (intent.wantsNoRain && w && isRainExpected(w)) return false;

  if (intent.wantsGoodWeather && w && (w.weatherScore ?? 0) < 52) return false;

  return true;
}

function matchesResidualText(poi: POI, residual: string): boolean {
  if (!residual) return true;
  if (normalize(poi.name).includes(residual)) return true;
  if (poi.tags.some((t) => normalize(t).includes(residual))) return true;
  for (const e of poi.dynamicContext?.activeEvents ?? []) {
    if (normalize(e.title).includes(residual)) return true;
    if (e.description && normalize(e.description).includes(residual)) return true;
  }
  return false;
}

function eventFacetActive(
  state: FilterState,
  intent: ReturnType<typeof parseEventSearchIntent>,
): boolean {
  if (intent.mentionsEvents || intent.time !== "any" || intent.categories.length > 0) {
    return true;
  }
  if (state.eventTimeFilter !== "any") return true;
  return !Object.values(state.enabledEventCategories).every(Boolean);
}

function effectiveEventTime(
  state: FilterState,
  intent: ReturnType<typeof parseEventSearchIntent>,
): "any" | "today" | "weekend" {
  if (intent.time !== "any") return intent.time;
  return state.eventTimeFilter;
}

function allowedEventCategories(
  state: FilterState,
  intent: ReturnType<typeof parseEventSearchIntent>,
): Set<EventCategory> {
  const all = EVENT_CATEGORY_REGISTRY.map((c) => c.id);
  if (intent.categories.length > 0) {
    return new Set(
      intent.categories.filter((c) => state.enabledEventCategories[c]),
    );
  }
  return new Set(
    all.filter((c) => state.enabledEventCategories[c]),
  );
}

function poiMatchesEventFacets(
  poi: POI,
  state: FilterState,
  intent: ReturnType<typeof parseEventSearchIntent>,
): boolean {
  const time = effectiveEventTime(state, intent);
  const cats = allowedEventCategories(state, intent);
  const events = poi.dynamicContext?.activeEvents ?? [];
  return events.some((e) => {
    if (!cats.has(e.category)) return false;
    if (time === "today" && !isHappeningToday(e)) return false;
    if (time === "weekend" && !isHappeningThisWeekend(e)) return false;
    return true;
  });
}

/**
 * Pure filter pass: POIs matching voivodeship, enabled categories, text, bbox,
 * optional dynamic event facets, keyword weather intent, and optional AI plan.
 * TODO: Semantic event search (embeddings) instead of keyword residual matching.
 * TODO: Semantic weather search (natural language beyond keyword rules).
 */
export function runFilterEngine(
  pois: POI[],
  state: FilterState,
): { filtered: POI[]; meta: FilterMeta } {
  const plan = state.aiPlan;
  const minPop = plan?.minPopularity;
  const matchedSet =
    plan?.matchedPoiIds && plan.matchedPoiIds.length > 0
      ? new Set(plan.matchedPoiIds)
      : null;

  const weatherIntent = parseWeatherSearchIntent(state.searchText);
  const intent = parseEventSearchIntent(weatherIntent.residualText);
  const residual = intent.residualText;
  const facetOn = eventFacetActive(state, intent);
  /**
   * Mock/real AI search already interpreted the prompt into IDs; requiring the same
   * words to appear in POI names/tags (e.g. "rain hikes") would drop every match → 0
   * results in the sidebar while the map still showed only unrelated event markers.
   */
  const skipKeywordResidual =
    matchedSet != null &&
    plan?.matchedPoiIds != null &&
    plan.matchedPoiIds.length > 0;

  const filtered = pois.filter((poi) => {
    if (state.voivodeshipId && poi.voivodeshipId !== state.voivodeshipId) {
      return false;
    }
    if (!state.enabledCategories[poi.category]) return false;
    if (!inBBox(poi, state.bbox)) return false;

    if (facetOn) {
      if (!poiMatchesEventFacets(poi, state, intent)) return false;
      if (!skipKeywordResidual && !matchesResidualText(poi, residual)) return false;
    } else if (!skipKeywordResidual && !matchesResidualText(poi, residual)) {
      return false;
    }

    if (matchedSet && !matchedSet.has(poi.id)) return false;

    if (
      plan?.preferredCategories?.length &&
      !plan.preferredCategories.includes(poi.category)
    ) {
      return false;
    }
    if (plan?.requiredTags?.length) {
      const tags = new Set(poi.tags.map((t) => normalize(t)));
      for (const t of plan.requiredTags) {
        if (!tags.has(normalize(t))) return false;
      }
    }
    if (plan?.bannedTags?.length) {
      const tags = new Set(poi.tags.map((t) => normalize(t)));
      for (const t of plan.bannedTags) {
        if (tags.has(normalize(t))) return false;
      }
    }
    if (minPop != null && (poi.popularity ?? 0) < minPop) return false;

    if (!poiMatchesWeatherIntent(poi, weatherIntent)) return false;

    if (plan?.seasonalHint && poi.seasonality?.note) {
      if (
        !normalize(poi.seasonality.note).includes(normalize(plan.seasonalHint))
      ) {
        return false;
      }
    }
    return true;
  });

  if (matchedSet && plan?.matchedPoiIds?.length) {
    const order = new Map(plan.matchedPoiIds.map((id, i) => [id, i]));
    filtered.sort((a, b) => {
      const ia = order.get(a.id);
      const ib = order.get(b.id);
      if (ia !== undefined && ib !== undefined) return ia - ib;
      if (ia !== undefined) return -1;
      if (ib !== undefined) return 1;
      return 0;
    });
  } else if (weatherIntent.boostByWeatherScore) {
    filtered.sort((a, b) => {
      const sa = a.dynamicContext?.weather?.weatherScore;
      const sb = b.dynamicContext?.weather?.weatherScore;
      if (sa != null && sb != null) return sb - sa;
      if (sa != null) return -1;
      if (sb != null) return 1;
      return 0;
    });
  }

  return {
    filtered,
    meta: {
      filteredCount: filtered.length,
      activeAiPlan: plan,
    },
  };
}

function inBBox(poi: POI, bbox: FilterState["bbox"]): boolean {
  if (!bbox) return true;
  const { west, south, east, north } = bbox;
  return (
    poi.lng >= west && poi.lng <= east && poi.lat >= south && poi.lat <= north
  );
}
