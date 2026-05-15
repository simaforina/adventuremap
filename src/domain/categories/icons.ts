import type { LucideIcon } from "lucide-react";
import { Bike, Castle, Mountain, Sparkles, Waves } from "lucide-react";

import type { PoiCategory } from "./types";

export const CATEGORY_ICONS: Record<PoiCategory, LucideIcon> = {
  wellness: Sparkles,
  active_leisure: Bike,
  lake: Waves,
  palace: Castle,
  mountain: Mountain,
};
