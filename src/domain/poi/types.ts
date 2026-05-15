import type { PoiDynamicContext } from "@/domain/events/types";
import type { PoiCategory } from "@/domain/categories/types";

export type { PoiCategory } from "@/domain/categories/types";
export { STATIC_CATEGORIES as POI_CATEGORY_REGISTRY } from "@/domain/categories/registry";

export type Seasonality = {
  months?: number[];
  note?: string;
};

export type PoiMetadata = {
  imageUrl?: string;
  description?: string;
  website?: string;
};

export type POI = {
  id: string;
  name: string;
  category: PoiCategory;
  lat: number;
  lng: number;
  tags: string[];
  voivodeshipId: string;
  seasonality?: Seasonality;
  dynamicData?: Record<string, unknown>;
  popularity?: number;
  metadata?: PoiMetadata;
  /** Populated at runtime from the events service — never persisted in mock JSON. */
  dynamicContext?: PoiDynamicContext;
};
