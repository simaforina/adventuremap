import type { PoiCategory } from "@/domain/categories/types";
import type { VoivodeshipId } from "@/domain/poi/voivodeships";

import type { POI } from "./types";
import raw from "./mock-dolnoslaskiev2.json";

type RawV2Poi = {
  id: string;
  name: string;
  category: string;
  region: string;
  lat: number;
  lng: number;
  tags?: string[];
  google_maps_url?: string;
  description?: string;
  imagePreviewUrl?: string | null;
  aiSignals?: Record<string, number>;
  contextualTags?: Record<string, unknown>;
};

const REGION_TO_VOIV: Record<string, VoivodeshipId> = {
  Dolnośląskie: "dolnoslaskie",
  Karkonosze: "dolnoslaskie",
  "Góry Sowie": "dolnoslaskie",
  Mazowieckie: "mazowieckie",
  Małopolskie: "malopolskie",
  Opolskie: "opolskie",
  Podkarpackie: "podkarpackie",
  Pomorskie: "pomorskie",
  Świętokrzyskie: "swietokrzyskie",
};

/** Map dataset labels to the five app categories. */
const CATEGORY_MAP: Record<string, PoiCategory> = {
  mountain: "mountain",
  palace: "palace",
  lake: "lake",
  wellness: "wellness",
  active_leisure: "active_leisure",
  castle: "palace",
  beach: "lake",
};

function isPoiRow(x: unknown): x is RawV2Poi {
  if (typeof x !== "object" || x === null) return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.name === "string" &&
    typeof o.lat === "number" &&
    typeof o.lng === "number" &&
    typeof o.category === "string" &&
    typeof o.region === "string"
  );
}

function collectPoiRows(node: unknown, acc: RawV2Poi[]): void {
  if (node === null || node === undefined) return;
  if (Array.isArray(node)) {
    for (const item of node) collectPoiRows(item, acc);
    return;
  }
  if (typeof node !== "object") return;
  if (isPoiRow(node)) {
    acc.push(node);
    return;
  }
  for (const v of Object.values(node)) {
    if (v !== null && typeof v === "object") collectPoiRows(v, acc);
  }
}

function mapCategory(raw: string): PoiCategory {
  const mapped = CATEGORY_MAP[raw];
  if (!mapped) {
    throw new Error(`mock-dolnoslaskiev2: unknown category "${raw}"`);
  }
  return mapped;
}

function mapVoivodeship(region: string): VoivodeshipId {
  const id = REGION_TO_VOIV[region];
  if (!id) {
    throw new Error(`mock-dolnoslaskiev2: unknown region "${region}"`);
  }
  return id;
}

function toPoi(row: RawV2Poi): POI {
  const hasMeta = Boolean(row.description?.trim() || row.imagePreviewUrl);
  return {
    id: row.id,
    name: row.name,
    category: mapCategory(row.category),
    lat: row.lat,
    lng: row.lng,
    tags: row.tags ?? [],
    voivodeshipId: mapVoivodeship(row.region),
    ...(hasMeta ?
      {
        metadata: {
          ...(row.description?.trim() && { description: row.description.trim() }),
          ...(row.imagePreviewUrl && { imageUrl: row.imagePreviewUrl }),
        },
      }
    : {}),
    dynamicData: {
      region: row.region,
      google_maps_url: row.google_maps_url,
      aiSignals: row.aiSignals,
      contextualTags: row.contextualTags,
    },
  };
}

const collected: RawV2Poi[] = [];
collectPoiRows(raw, collected);

export const MOCK_POIS_DOLNOSLASKIE: POI[] = collected.map(toPoi);
