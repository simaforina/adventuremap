import type { Event } from "@/domain/events/types";

/**
 * Pluggable event source (RSS, HTTP, scraper, partner API).
 * Providers stay isolated; orchestration lives in {@link ../ingest/pipeline}.
 */
export interface EventsProvider {
  readonly id: string;
  fetchEvents(): Promise<Event[]>;
}
