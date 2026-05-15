import type { AISearchResult } from "./types";

export interface AISearchProvider {
  search(prompt: string, voivodeshipId: string): Promise<AISearchResult>;
}
