import type { POI } from "@/domain/poi/types";
import { MOCK_POIS_DOLNOSLASKIE } from "@/domain/poi/mock-dolnoslaskie.data";

import type { POIDataRepository, PoiQuery } from "./repository";

function parseBbox(raw: string | undefined): {
  west: number;
  south: number;
  east: number;
  north: number;
} | null {
  if (!raw) return null;
  const parts = raw.split(",").map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return null;
  const [west, south, east, north] = parts;
  return { west, south, east, north };
}

export class MockPOIRepository implements POIDataRepository {
  async listPois(query: PoiQuery): Promise<POI[]> {
    let rows = [...MOCK_POIS_DOLNOSLASKIE];
    if (query.voivodeshipId) {
      rows = rows.filter((p) => p.voivodeshipId === query.voivodeshipId);
    }
    if (query.categories?.length) {
      const set = new Set(query.categories);
      rows = rows.filter((p) => set.has(p.category));
    }
    const box = parseBbox(query.bbox);
    if (box) {
      rows = rows.filter(
        (p) =>
          p.lng >= box.west &&
          p.lng <= box.east &&
          p.lat >= box.south &&
          p.lat <= box.north,
      );
    }
    return rows;
  }
}

export const defaultMockRepository = new MockPOIRepository();
