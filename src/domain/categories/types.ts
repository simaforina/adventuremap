import type { LucideIcon } from "lucide-react";

export type PoiCategory =
  | "wellness"
  | "active_leisure"
  | "lake"
  | "palace"
  | "mountain";

export type StaticCategoryDefinition = {
  id: PoiCategory;
  labelPl: string;
  labelEn: string;
  icon: LucideIcon;
  zIndex: number;
  clusterGroup: string;
  defaultVisible: boolean;
};
