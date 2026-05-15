import {
  Bike,
  Castle,
  Mountain,
  Sparkles,
  Waves,
} from "lucide-react";

import type { PoiCategory, StaticCategoryDefinition } from "./types";

export const STATIC_CATEGORIES: readonly StaticCategoryDefinition[] = [
  {
    id: "wellness",
    labelPl: "Wellness",
    labelEn: "Wellness",
    icon: Sparkles,
    zIndex: 400,
    clusterGroup: "static",
    defaultVisible: true,
  },
  {
    id: "active_leisure",
    labelPl: "Aktywny wypoczynek",
    labelEn: "Active leisure",
    icon: Bike,
    zIndex: 410,
    clusterGroup: "static",
    defaultVisible: true,
  },
  {
    id: "lake",
    labelPl: "Jeziora i woda",
    labelEn: "Lakes & water",
    icon: Waves,
    zIndex: 420,
    clusterGroup: "static",
    defaultVisible: true,
  },
  {
    id: "palace",
    labelPl: "Pałace i zamki",
    labelEn: "Palaces & castles",
    icon: Castle,
    zIndex: 430,
    clusterGroup: "static",
    defaultVisible: true,
  },
  {
    id: "mountain",
    labelPl: "Góry",
    labelEn: "Mountains",
    icon: Mountain,
    zIndex: 440,
    clusterGroup: "static",
    defaultVisible: true,
  },
] as const;

export function getCategoryDefinition(
  id: PoiCategory,
): StaticCategoryDefinition | undefined {
  return STATIC_CATEGORIES.find((c) => c.id === id);
}
