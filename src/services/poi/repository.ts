import type { POI } from "@/domain/poi/types";

export type PoiQuery = {
  voivodeshipId?: string;
  categories?: string[];
  bbox?: string;
};

export interface POIDataRepository {
  listPois(query: PoiQuery): Promise<POI[]>;
}
