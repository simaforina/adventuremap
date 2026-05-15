/**
 * Simplified voivodeship boundaries (WGS84) from
 * https://github.com/ppatrzyk/polska-geojson — `wojewodztwa/wojewodztwa-min.geojson`
 * (MIT). For production accuracy near borders, plan to move to PostGIS (see plan).
 */
import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";

let cache: FeatureCollection<Polygon | MultiPolygon> | null = null;
let inflight: Promise<FeatureCollection<Polygon | MultiPolygon>> | null = null;

export function clearVoivodeshipsGeoJsonCache(): void {
  cache = null;
  inflight = null;
}

/**
 * Fetches bundled GeoJSON once; safe to call from the browser.
 * Pass `baseUrl` when running on the server (e.g. `process.env.NEXT_PUBLIC_APP_URL`).
 */
export function loadPolandVoivodeshipsGeoJson(
  baseUrl = "",
): Promise<FeatureCollection<Polygon | MultiPolygon>> {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    const path = "/geo/voivodeships/poland-voivodeships.geojson";
    const url = baseUrl ? new URL(path, baseUrl).toString() : path;
    inflight = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load voivodeships GeoJSON: ${res.status}`);
        return res.json() as Promise<FeatureCollection<Polygon | MultiPolygon>>;
      })
      .then((data) => {
        cache = data;
        return data;
      });
  }
  return inflight;
}
