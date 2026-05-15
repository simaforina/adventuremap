import type { Event } from "@/domain/events/types";

import { mergeEvents, validateEvents } from "../storage/eventsJson";
import { castlesEventsProvider } from "../sources/castlesEventsProvider";
import { tourismEventsProvider } from "../sources/tourismEventsProvider";
import { wellnessEventsProvider } from "../sources/wellnessEventsProvider";
import type { EventsProvider } from "../types";

export const DEFAULT_EVENT_PROVIDERS: EventsProvider[] = [
  castlesEventsProvider,
  wellnessEventsProvider,
  tourismEventsProvider,
];

/**
 * Aggregates all registered providers, merges, and validates.
 * Future: schedule ingestion, persist snapshots, diff against previous run.
 */
export async function ingestEventsFromProviders(
  providers: readonly EventsProvider[] = DEFAULT_EVENT_PROVIDERS,
): Promise<Event[]> {
  const batches = await Promise.all(providers.map((p) => p.fetchEvents()));
  const merged = mergeEvents(batches.flat());
  const { valid } = validateEvents(merged as unknown[]);
  return valid;
}
