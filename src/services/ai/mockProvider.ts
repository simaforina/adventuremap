import { MOCK_POIS_DOLNOSLASKIE } from "@/domain/poi/mock-dolnoslaskie.data";

import { rankMockPoisForPrompt } from "./mockRank";
import type { AISearchProvider } from "./provider";
import type { AISearchResult, SearchPlan } from "./types";

const MAX_MATCH_IDS = 32;

function preferredCategoriesFromPrompt(prompt: string): SearchPlan["preferredCategories"] {
  const p = prompt.toLowerCase();
  const out = new Set<NonNullable<SearchPlan["preferredCategories"]>[number]>();

  if (p.includes("lake") || p.includes("jezior") || p.includes("beach")) out.add("lake");
  if (p.includes("spa") || p.includes("wellness") || p.includes("relaks")) out.add("wellness");
  if (p.includes("palace") || p.includes("castle") || p.includes("zamek") || p.includes("pałac")) {
    out.add("palace");
  }
  if (p.includes("hike") || p.includes("trek") || p.includes("gór") || p.includes("mountain")) {
    out.add("mountain");
  }
  if (p.includes("bike") || p.includes("rower") || p.includes("kayak") || p.includes("active")) {
    out.add("active_leisure");
  }

  return out.size ? [...out] : undefined;
}

/**
 * Mock AI: ranks POIs in the selected voivodeship using tags, contextual hints,
 * and numeric `aiSignals` from `mock-dolnoslaskiev2.json` (via `MOCK_POIS_DOLNOSLASKIE`).
 */
export class MockAISearchProvider implements AISearchProvider {
  async search(prompt: string, voivodeshipId: string): Promise<AISearchResult> {
    const trimmed = prompt.trim();
    if (!trimmed) {
      return {
        explanation: "Enter a short description (e.g. quiet place in nature).",
        plan: {},
      };
    }

    const preferredCategories = preferredCategoriesFromPrompt(trimmed);

    const inRegion = MOCK_POIS_DOLNOSLASKIE.filter(
      (p) => p.voivodeshipId === voivodeshipId,
    );

    if (!inRegion.length) {
      return {
        explanation: `No mock POIs for region "${voivodeshipId}".`,
        plan: {},
      };
    }

    const allowedCatSet = preferredCategories?.length
      ? new Set(preferredCategories)
      : null;
    const candidates = allowedCatSet
      ? inRegion.filter((p) => allowedCatSet.has(p.category))
      : inRegion;

    const ranked = rankMockPoisForPrompt(candidates, trimmed);
    const minScore = ranked[0] ? Math.max(0.15, ranked[0].score * 0.35) : 0;
    const picked = ranked
      .filter((r) => r.score >= minScore)
      .slice(0, MAX_MATCH_IDS);

    const ids =
      picked.length > 0
        ? picked.map((r) => r.id)
        : ranked.slice(0, 12).map((r) => r.id);

    const top = ranked.slice(0, 3);
    const nameById = new Map(candidates.map((p) => [p.id, p.name] as const));
    const topNames = top.map((t) => nameById.get(t.id) ?? t.id).join(", ");

    const hintSet = new Set<string>();
    for (const t of top) for (const h of t.hints) hintSet.add(h);
    const hintStr = [...hintSet].slice(0, 5).join(", ");

    const explanation = [
      `Matched ${ids.length} place(s) in this region from tags + scores.`,
      topNames ? `Top picks: ${topNames}.` : "",
      hintStr ? `Signals used: ${hintStr}.` : "",
      "Mock AI — swap for a real model later.",
    ]
      .filter(Boolean)
      .join(" ");

    const plan: SearchPlan = {
      matchedPoiIds: ids,
      preferredCategories,
    };

    return { explanation, plan };
  }
}

export const defaultMockAiProvider = new MockAISearchProvider();
