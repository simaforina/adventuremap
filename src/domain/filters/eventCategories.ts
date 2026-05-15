import type { EventCategory } from "@/domain/events/types";

/** UI + filter defaults: stable order for sidebars */
export const EVENT_CATEGORY_REGISTRY: {
  id: EventCategory;
  labelEn: string;
  emoji: string;
}[] = [
  { id: "festival", labelEn: "Festival", emoji: "🎪" },
  { id: "medieval", labelEn: "Medieval / castle", emoji: "🏰" },
  { id: "concert", labelEn: "Concert / music", emoji: "🎵" },
  { id: "wellness", labelEn: "Wellness / spa", emoji: "🧖" },
  { id: "market", labelEn: "Market / fair", emoji: "🛍️" },
  { id: "food", labelEn: "Food & drink", emoji: "🍽️" },
  { id: "sport", labelEn: "Sport", emoji: "🏃" },
  { id: "family", labelEn: "Family", emoji: "👨‍👩‍👧" },
  { id: "seasonal", labelEn: "Seasonal", emoji: "🍂" },
];
