/**
 * Future HTML/RSS/ICS normalizers.
 * TODO: Wire dedicated scraper parsers per provider.
 */
export function parseUnknownFeedPayload(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object" && Array.isArray((payload as { events?: unknown[] }).events)) {
    return (payload as { events: unknown[] }).events;
  }
  return [];
}
