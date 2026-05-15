import type { POI } from "@/domain/poi/types";
import type { Event } from "@/domain/events/types";

const PAD = 0.12;

/**
 * Keeps events tied to a POI in the active region, plus loose lat/lng matches
 * inside the region bounding envelope (for standalone tourism pins).
 */
export function filterEventsForRegionalPois(
  events: readonly Event[],
  regionPois: readonly POI[],
): Event[] {
  if (!regionPois.length) return [];
  const ids = new Set(regionPois.map((p) => p.id));
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;
  for (const p of regionPois) {
    minLat = Math.min(minLat, p.lat);
    maxLat = Math.max(maxLat, p.lat);
    minLng = Math.min(minLng, p.lng);
    maxLng = Math.max(maxLng, p.lng);
  }
  const south = minLat - PAD;
  const north = maxLat + PAD;
  const west = minLng - PAD;
  const east = maxLng + PAD;

  return events.filter((e) => {
    if (e.placeId && ids.has(e.placeId)) return true;
    if (!e.placeId) {
      return (
        e.lat >= south && e.lat <= north && e.lng >= west && e.lng <= east
      );
    }
    return false;
  });
}
