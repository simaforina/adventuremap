import bbox from "@turf/bbox";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point } from "@turf/helpers";
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from "geojson";

import type { VoivodeshipId } from "@/domain/poi/voivodeships";
import { GEOJSON_NAZWA_TO_ID, voivodeshipIdFromGeoNazwa } from "@/domain/poi/voivodeships";

export type TurfBBox = readonly [number, number, number, number];

export type ResolveVoivodeshipResult = {
  voivodeshipId: VoivodeshipId;
  feature: Feature<Polygon | MultiPolygon>;
  bbox: TurfBBox;
};

/**
 * @param lngLat WGS84 longitude, latitude (GeoJSON order).
 */
export function resolveVoivodeship(
  lng: number,
  lat: number,
  collection: FeatureCollection<Polygon | MultiPolygon>,
): ResolveVoivodeshipResult | null {
  const pt = point([lng, lat]);
  for (const raw of collection.features) {
    const f = raw as Feature<Polygon | MultiPolygon>;
    if (!f.geometry) continue;
    if (!booleanPointInPolygon(pt, f)) continue;
    const nazwa =
      f.properties && typeof f.properties === "object" && "nazwa" in f.properties
        ? String((f.properties as { nazwa?: string }).nazwa)
        : undefined;
    const voivodeshipId = voivodeshipIdFromGeoNazwa(nazwa);
    if (!voivodeshipId) continue;
    const b = bbox(f);
    return {
      voivodeshipId,
      feature: f,
      bbox: [b[0], b[1], b[2], b[3]] as const,
    };
  }
  return null;
}

/**
 * Turf bbox: `[west, south, east, north]` = `[minLng, minLat, maxLng, maxLat]`.
 * Leaflet `fitBounds` expects `LatLngBoundsLiteral`: `[[south, west], [north, east]]`.
 */
export function turfBBoxToLeafletBounds(
  bboxCoords: TurfBBox,
): [[number, number], [number, number]] {
  const [west, south, east, north] = bboxCoords;
  return [
    [south, west],
    [north, east],
  ];
}

function nazwaForVoivodeshipId(id: VoivodeshipId): string | undefined {
  const entries = Object.entries(GEOJSON_NAZWA_TO_ID) as [string, VoivodeshipId][];
  return entries.find(([, v]) => v === id)?.[0];
}

/** Match bundled GeoJSON feature when geolocation is unavailable but `voivodeshipId` is known. */
export function findVoivodeshipFeatureById(
  collection: FeatureCollection<Polygon | MultiPolygon>,
  id: VoivodeshipId,
): Feature<Polygon | MultiPolygon> | null {
  const nazwa = nazwaForVoivodeshipId(id);
  if (!nazwa) return null;
  const hit = collection.features.find(
    (raw) =>
      raw &&
      typeof raw === "object" &&
      "properties" in raw &&
      raw.properties &&
      typeof raw.properties === "object" &&
      "nazwa" in raw.properties &&
      String((raw.properties as { nazwa?: string }).nazwa) === nazwa,
  );
  return (hit as Feature<Polygon | MultiPolygon>) ?? null;
}
