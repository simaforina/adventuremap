import { readFile } from "node:fs/promises";
import path from "node:path";

import type { Event, EventCategory } from "@/domain/events/types";

/** TODO: Plug Zod or similar when ingestion grows. */
const EVENT_CATEGORIES: ReadonlySet<string> = new Set<EventCategory>([
  "festival",
  "medieval",
  "concert",
  "wellness",
  "market",
  "food",
  "sport",
  "family",
  "seasonal",
]);

export type ValidationIssue = { id: string; reason: string };

function isIsoDate(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s.trim());
}

/**
 * Drops malformed records; callers should log `issues` in ingestion jobs.
 * TODO: AI-assisted repair / fuzzy dates when upstream data is messy.
 */
export function validateEvents(events: readonly unknown[]): {
  valid: Event[];
  issues: ValidationIssue[];
} {
  const valid: Event[] = [];
  const issues: ValidationIssue[] = [];

  for (const row of events) {
    if (typeof row !== "object" || row === null) {
      issues.push({ id: "(unknown)", reason: "not_an_object" });
      continue;
    }
    const e = row as Record<string, unknown>;
    const id = typeof e.id === "string" ? e.id : "";
    if (!id) {
      issues.push({ id: "(missing)", reason: "missing_id" });
      continue;
    }
    if (typeof e.title !== "string" || !e.title.trim()) {
      issues.push({ id, reason: "invalid_title" });
      continue;
    }
    const cat = typeof e.category === "string" ? e.category : "";
    if (!EVENT_CATEGORIES.has(cat)) {
      issues.push({ id, reason: `bad_category:${cat}` });
      continue;
    }
    if (typeof e.startDate !== "string" || !isIsoDate(e.startDate)) {
      issues.push({ id, reason: "bad_startDate" });
      continue;
    }
    if (e.endDate != null && (typeof e.endDate !== "string" || !isIsoDate(e.endDate))) {
      issues.push({ id, reason: "bad_endDate" });
      continue;
    }
    if (typeof e.lat !== "number" || typeof e.lng !== "number") {
      issues.push({ id, reason: "bad_coordinates" });
      continue;
    }
    valid.push(e as unknown as Event);
  }

  return { valid, issues };
}

/** Order-stable: first occurrence wins. */
export function deduplicateEvents(events: readonly Event[]): Event[] {
  const seen = new Set<string>();
  const out: Event[] = [];
  for (const e of events) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    out.push(e);
  }
  return out;
}

export function mergeEvents(batches: readonly Event[]): Event[] {
  return deduplicateEvents([...batches]);
}

type EventsFileShape = {
  events?: unknown[];
};

/**
 * Reads `/data/events.json` from the project root (Next.js cwd).
 */
export async function readEventsFromDisk(): Promise<Event[]> {
  const file = path.join(process.cwd(), "data", "events.json");
  const raw = await readFile(file, "utf8");
  const parsed = JSON.parse(raw) as EventsFileShape;
  const rows = Array.isArray(parsed.events) ? parsed.events : [];
  const { valid } = validateEvents(rows);
  return valid;
}
