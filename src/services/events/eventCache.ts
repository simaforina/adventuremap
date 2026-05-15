import type { Event } from "@/domain/events/types";

import { readEventsFromDisk } from "./storage/eventsJson";

let memoryCache: Event[] | null = null;

/**
 * In-process cache for the static aggregate. Cleared only on redeploy / server restart.
 * TODO: TTL + ETag when events come from upstream APIs.
 */
export function primeEventCache(events: Event[]): void {
  memoryCache = events;
}

export function clearEventCache(): void {
  memoryCache = null;
}

export async function loadEventsCached(): Promise<Event[]> {
  if (memoryCache) return memoryCache;
  const data = await readEventsFromDisk();
  memoryCache = data;
  return data;
}
