import type { PoiCategory } from "@/domain/categories/types";
import type { EventCategory } from "@/domain/events/types";
import type { SearchPlan } from "@/services/ai/types";

import { defaultEventCategoryEnabled } from "./eventIntent";

export type BBoxFilter = {
  west: number;
  south: number;
  east: number;
  north: number;
};

export type EventTimeFilter = "any" | "today" | "weekend";

export type FilterState = {
  voivodeshipId: string | null;
  /** Categories currently shown on the map / in results */
  enabledCategories: Record<PoiCategory, boolean>;
  searchText: string;
  bbox: BBoxFilter | null;
  /** Last structured plan from AI search (merged into filtering). */
  aiPlan: SearchPlan | null;

  /** Event (non–POI category) facet toggles — keyword search can tighten further. */
  enabledEventCategories: Record<EventCategory, boolean>;
  /** Optional time window for linked events on places */
  eventTimeFilter: EventTimeFilter;
};

export type FilterMeta = {
  filteredCount: number;
  activeAiPlan: SearchPlan | null;
};

export function createDefaultFilterState(
  voivodeshipId: string | null,
): FilterState {
  return {
    voivodeshipId,
    enabledCategories: {
      wellness: true,
      active_leisure: true,
      lake: true,
      palace: true,
      mountain: true,
    },
    searchText: "",
    bbox: null,
    aiPlan: null,
    enabledEventCategories: defaultEventCategoryEnabled(),
    eventTimeFilter: "any",
  };
}
