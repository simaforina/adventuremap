import type { POI } from "@/domain/poi/types";

import {
  isHappeningThisWeekend,
  isHappeningToday,
} from "./helpers";

/**
 * Short labels for cards / lists.
 * TODO: Replace with LLM-written blurbs per POI + season.
 */
export function poiDynamicBadgeLabels(
  poi: POI,
  now: Date = new Date(),
): string[] {
  const ctx = poi.dynamicContext;
  if (!ctx?.activeEvents?.length) return [];
  const out: string[] = [];
  if (ctx.hasEventsToday) {
    out.push("🔥 Event today");
  }
  if (ctx.hasWeekendEvents) {
    const medieval =
      ctx.activeEvents.some(
        (e) =>
          e.category === "medieval" && isHappeningThisWeekend(e, now),
      );
    out.push(medieval ? "🏰 Medieval weekend" : "📅 Weekend events");
  }
  if (
    ctx.activeEvents.some(
      (e) => e.category === "wellness" && isHappeningToday(e, now),
    )
  ) {
    out.push("🧖 Wellness today");
  }
  return out;
}
