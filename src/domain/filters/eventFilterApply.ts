import type { Event } from "@/domain/events/types";
import {
  isHappeningThisWeekend,
  isHappeningToday,
} from "@/domain/events/helpers";

import { EVENT_CATEGORY_REGISTRY } from "./eventCategories";
import { parseEventSearchIntent } from "./eventIntent";
import type { FilterState } from "./types";

function effectiveEventTime(
  state: FilterState,
  intent: ReturnType<typeof parseEventSearchIntent>,
): "any" | "today" | "weekend" {
  if (intent.time !== "any") return intent.time;
  return state.eventTimeFilter;
}

function effectiveAllowedEventCategories(
  state: FilterState,
  intent: ReturnType<typeof parseEventSearchIntent>,
): Set<string> {
  const all = EVENT_CATEGORY_REGISTRY.map((c) => c.id);
  if (intent.categories.length > 0) {
    return new Set(
      intent.categories.filter((c) => state.enabledEventCategories[c]),
    );
  }
  return new Set(all.filter((c) => state.enabledEventCategories[c]));
}

/**
 * Events shown as map markers / lists: same category + time rules as POI event facets.
 */
export function filterVisibleEvents(
  events: readonly Event[],
  state: FilterState,
): Event[] {
  const intent = parseEventSearchIntent(state.searchText);
  const time = effectiveEventTime(state, intent);
  const cats = effectiveAllowedEventCategories(state, intent);

  return events.filter((e) => {
    if (!cats.has(e.category)) return false;
    if (time === "today" && !isHappeningToday(e)) return false;
    if (time === "weekend" && !isHappeningThisWeekend(e)) return false;
    return true;
  });
}
