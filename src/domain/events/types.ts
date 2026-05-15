import type { WeatherContext } from "@/domain/weather/types";

/**
 * Dynamic event domain model. Designed so future AI layers can attach signals
 * (see TODO notes in {@link Event.dynamicSignals}) without breaking consumers.
 */

export type EventCategory =
  | "festival"
  | "medieval"
  | "concert"
  | "wellness"
  | "market"
  | "food"
  | "sport"
  | "family"
  | "seasonal";

export interface Event {
  id: string;
  title: string;
  description?: string;

  category: EventCategory;

  /** ISO date (YYYY-MM-DD), local calendar semantics in helpers */
  startDate: string;
  endDate?: string;

  lat: number;
  lng: number;

  /** Link to a POI `id` from the places dataset; drives map enrichment. */
  placeId?: string;

  /** Mirrors `placeId` when events are authored against `mock-dolnoslaskiev2.json`. */
  poiId?: string;

  /**
   * Optional embedded POI row snapshot (same shape as in `mock-dolnoslaskiev2.json`).
   * For tooling / docs; runtime enrichment uses `placeId` only.
   */
  poi?: Record<string, unknown>;

  sourceUrl?: string;
  sourceType?: string;

  tags?: string[];

  /** Optional scoring / classification hints; AI may populate later. */
  dynamicSignals?: {
    popularity?: number;
    familyFriendly?: boolean;
    likelyCrowded?: boolean;
  };
}

export type PoiDynamicContext = {
  activeEvents?: Event[];
  hasEventsToday?: boolean;
  hasWeekendEvents?: boolean;
  /** Live Open-Meteo snapshot; never written to source JSON. */
  weather?: WeatherContext;
};
