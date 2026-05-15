import type { POI } from "@/domain/poi/types";

import {
  getEventsNearPlace,
  isHappeningThisWeekend,
  isHappeningToday,
} from "./helpers";
import type { Event, PoiDynamicContext } from "./types";

/**
 * Runtime-only enrichment: never mutates the original POI objects from JSON.
 * Returns new objects with `dynamicContext` computed from the event list.
 */
export function enrichPoisWithEvents(
  pois: readonly POI[],
  events: readonly Event[],
  now: Date = new Date(),
): POI[] {
  return pois.map((poi) => {
    const activeEvents = getEventsNearPlace(events, poi.id);
    const hasEventsToday = activeEvents.some((e) => isHappeningToday(e, now));
    const hasWeekendEvents = activeEvents.some((e) =>
      isHappeningThisWeekend(e, now),
    );
    const ctx: PoiDynamicContext = {
      activeEvents: activeEvents.length ? activeEvents : undefined,
      hasEventsToday: hasEventsToday || undefined,
      hasWeekendEvents: hasWeekendEvents || undefined,
    };
    if (
      !ctx.activeEvents &&
      !ctx.hasEventsToday &&
      !ctx.hasWeekendEvents
    ) {
      return { ...poi };
    }
    return { ...poi, dynamicContext: ctx };
  });
}
