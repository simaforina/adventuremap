import type { EventCategory } from "@/domain/events/types";

import { EVENT_CATEGORY_REGISTRY } from "./eventCategories";

const ALL_EVENT_CATEGORIES: EventCategory[] = EVENT_CATEGORY_REGISTRY.map(
  (c) => c.id,
);

export type EventTimeIntent = "any" | "today" | "weekend";

export type EventIntent = {
  /** Text left after stripping event/time phrases (for POI name/tag match). */
  residualText: string;
  time: EventTimeIntent;
  /** Categories to require; empty = no category constraint from the query. */
  categories: EventCategory[];
  /** Query mentioned events explicitly — used when residual is empty. */
  mentionsEvents: boolean;
};

function normalize(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Keyword-based query understanding (no LLM).
 * TODO: Replace with semantic / embedding search when AI enrichment lands.
 */
export function parseEventSearchIntent(raw: string): EventIntent {
  let s = normalize(raw);
  const categories = new Set<EventCategory>();
  let time: EventTimeIntent = "any";
  let mentionsEvents = false;

  const phrase = (pattern: RegExp, fn: () => void) => {
    const next = s.replace(pattern, " ").trim();
    if (next !== s) {
      fn();
      s = next;
      mentionsEvents = true;
    }
  };

  phrase(/\bthis weekend\b|\bweekend events?\b|\bat the weekend\b|\bon the weekend\b/gi, () => {
    time = "weekend";
  });
  phrase(/\bhappening this weekend\b|\bfor the weekend\b/gi, () => {
    time = "weekend";
  });

  phrase(/\bhappening today\b|\bwellness today\b/gi, () => {
    time = "today";
    mentionsEvents = true;
  });

  phrase(/\btoday\b|\btonight\b|\bthis evening\b/gi, () => {
    time = "today";
  });

  phrase(/\bevents?\b|\bfestivals?\b|\bwhat'?s on\b|\bhappening\b/gi, () => {
    mentionsEvents = true;
  });

  const keywordCategory: [RegExp, EventCategory][] = [
    [/\bmedieval\b|\bknight\b|\brenaissance fair\b/gi, "medieval"],
    [/\bwellness\b|\bspa weekend\b|\bthermal\b|\bretreat\b/gi, "wellness"],
    [/\bconcert\b|\bmusic festival\b|\bgig\b/gi, "concert"],
    [/\bmarket\b|\bfair\b|\bchristmas market\b|\bjarmark\b/gi, "market"],
    [/\bcraft fair\b|\bfood truck\b|\btasting\b/gi, "food"],
    [/\bfestival\b|\bcelebration\b/gi, "festival"],
    [/\bsport\b|\bmarathon\b|\brace\b/gi, "sport"],
    [/\bfamily\b|\bkids\b|\bchildren\b/gi, "family"],
    [/\bcastle events?\b|\bat the castle\b|\bzamek\b/gi, "medieval"],
    [/\bseasonal\b|\bharvest\b|\bchristmas\b|\beaster\b/gi, "seasonal"],
  ];

  for (const [re, cat] of keywordCategory) {
    const next = s.replace(re, " ").trim();
    if (next !== s) {
      categories.add(cat);
      s = next;
    }
  }

  if (/\bweekend\b/.test(s) && time === "any") {
    time = "weekend";
    s = s.replace(/\bweekend\b/gi, " ").trim();
    mentionsEvents = true;
  }

  const residualText = normalize(s);

  return {
    residualText,
    time,
    categories: categories.size ? [...categories] : [],
    mentionsEvents,
  };
}

export function defaultEventCategoryEnabled(): Record<EventCategory, boolean> {
  return Object.fromEntries(
    ALL_EVENT_CATEGORIES.map((id) => [id, true]),
  ) as Record<EventCategory, boolean>;
}
