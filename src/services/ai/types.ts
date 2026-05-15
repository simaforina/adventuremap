import type { PoiCategory } from "@/domain/categories/types";

export type SearchPlan = {
  preferredCategories?: PoiCategory[];
  requiredTags?: string[];
  bannedTags?: string[];
  minPopularity?: number;
  seasonalHint?: string;
  /**
   * Mock AI: POI ids in this voivodeship, best match first (tags + aiSignals).
   * When set, the filter engine keeps only these ids (plus other filters).
   */
  matchedPoiIds?: string[];
};

export type AISearchResult = {
  explanation: string;
  plan: SearchPlan;
};
