import type { POI } from "@/domain/poi/types";

export type RankedPoi = {
  id: string;
  score: number;
  hints: string[];
};

function normalizePrompt(raw: string): string {
  let s = raw.toLowerCase().trim();
  s = s.replace(/\bquite\b/g, "quiet");
  return s;
}

const STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "this",
  "that",
  "jest",
  "bardzo",
]);

function tokensFromPrompt(normalized: string): string[] {
  return normalized
    .split(/[^a-ząćęłńóśżźĄĆĘŁŃÓŚŻŹ0-9]+/i)
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

function contextualBlob(poi: POI): string {
  const parts: string[] = [poi.name, poi.category, ...poi.tags];
  const ctx = poi.dynamicData?.contextualTags;
  if (ctx && typeof ctx === "object") {
    for (const [k, v] of Object.entries(ctx)) {
      if (k === "best_for" && Array.isArray(v)) {
        parts.push(...v.map(String));
      } else if (typeof v === "string" || typeof v === "number") {
        parts.push(String(v));
      }
    }
  }
  return parts.join(" ").toLowerCase().replace(/_/g, " ");
}

function tagTokenScore(poi: POI, tokens: string[]): { score: number; hits: string[] } {
  const blob = contextualBlob(poi);
  const hits: string[] = [];
  let score = 0;
  for (const tok of tokens) {
    if (blob.includes(tok)) {
      score += 1;
      hits.push(tok);
    }
  }
  return { score, hits };
}

type Signals = {
  quiet_score?: number;
  nature_score?: number;
  family_score?: number;
  crowd_score?: number;
  scenic_score?: number;
  difficulty_score?: number;
  restoration_score?: number;
};

function readSignals(poi: POI): Signals | null {
  const raw = poi.dynamicData?.aiSignals;
  if (!raw || typeof raw !== "object") return null;
  return raw as Signals;
}

function signalScore(poi: POI, p: string): { score: number; hints: string[] } {
  const sig = readSignals(poi);
  const hints: string[] = [];
  if (!sig) return { score: 0, hints };

  let acc = 0;

  const wantsLowCrowd =
    /\b(uncrowd|uncrowded|empty|solitude|avoid crowds|no crowds|not crowded|less crowded)\b/.test(
      p,
    );

  if (/\b(quiet|spokoj|calm|peace)\b/.test(p)) {
    const v = (sig.quiet_score ?? 0) * 1.15;
    acc += v;
    hints.push("quiet");
  }
  if (/\b(nature|natural|forest|las|green)\b/.test(p)) {
    const v = (sig.nature_score ?? 0) * 1.15;
    acc += v;
    hints.push("nature");
  }
  if (/\b(family|families|kids|dziec)\b/.test(p)) {
    acc += (sig.family_score ?? 0) * 0.95;
    hints.push("family");
  }
  if (wantsLowCrowd) {
    acc += (1 - (sig.crowd_score ?? 0.5)) * 0.85;
    hints.push("low-crowd");
  }
  if (/\b(crowd|busy|popular|vibe)\b/.test(p) && !wantsLowCrowd) {
    acc += (sig.crowd_score ?? 0) * 0.5;
    hints.push("crowd-level");
  }
  if (/\b(view|scenic|panorama|photo)\b/.test(p)) {
    acc += (sig.scenic_score ?? 0) * 0.85;
    hints.push("scenic");
  }
  if (/\b(hike|trek|trail|sport|active)\b/.test(p)) {
    acc += (sig.difficulty_score ?? 0) * 0.65;
    hints.push("active");
  }
  if (/\b(spa|wellness|rest|reset|relax)\b/.test(p)) {
    acc += (sig.restoration_score ?? 0) * 1.05;
    hints.push("restoration");
  }

  return { score: acc, hints };
}

/**
 * Rank POIs for a free-text prompt using tag/name overlap + `aiSignals` from mock data.
 */
export function rankMockPoisForPrompt(pois: POI[], prompt: string): RankedPoi[] {
  const p = normalizePrompt(prompt);
  const tokens = tokensFromPrompt(p);

  const ranked: RankedPoi[] = pois.map((poi) => {
    const { score: tagS, hits: tagHits } = tagTokenScore(poi, tokens);
    const { score: sigS, hints: sigHints } = signalScore(poi, p);
    const combined = tagS * 1.35 + sigS * 1.0;
    const hints = [...new Set([...tagHits.slice(0, 4), ...sigHints])];
    return { id: poi.id, score: combined, hints };
  });

  ranked.sort((a, b) => b.score - a.score);
  return ranked;
}
