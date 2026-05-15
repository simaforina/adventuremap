/**
 * One-off: fix lat/lng + google_maps_url for mock-dolnoslaskiev2.json
 * Sources: Wikidata, OSM Nominatim, Wikipedia DMS, venue addresses.
 */
import fs from "node:fs";
import path from "node:path";

const file = path.resolve(
  import.meta.dirname,
  "../src/domain/poi/mock-dolnoslaskiev2.json",
);

/** [lat, lng] WGS84 */
const fixes = {
  sleza: [50.864088, 16.707496],
  sniezka: [50.736033, 15.739608],
  szczeliniec_wielki: [50.484814, 16.341006],
  bledne_skaly: [50.478265, 16.290581],
  wielka_sowa: [50.680278, 16.485556],
  karpatka: [50.7775, 15.74825],
  klodzka_gora: [50.394722, 16.765833],
  okole: [50.838889, 15.94],
  ksiaz_castle: [50.842211, 16.291846],
  czocha_castle: [51.030556, 15.303611],
  grodno_castle: [50.776389, 16.408611],
  bolkow_castle: [50.921779, 16.097933],
  chojnik_castle: [50.833826, 15.644145],
  moszna_castle: [50.440788, 17.767552],
  wojanow_palace: [50.875291, 15.813745],
  lomnica_palace: [50.876608, 15.808665],
  jezioro_bystrzyckie: [50.772, 16.4085],
  jezioro_mietkowskie: [50.957228, 16.618744],
  zalew_stara_morawa: [50.2685, 16.8705],
  jezioro_nyskie: [50.453916, 17.273961],
  jezioro_turawskie: [50.725413, 18.115449],
  kopalnia_wroclaw_beach: [51.206677, 16.939769],
  plaza_stogow_jezioro_mietkowskie: [50.9515, 16.6475],
  jezioro_lebskie_beach: [54.7065, 17.538],
  energylandia: [49.999396, 19.409816],
  suntago: [51.987528, 20.458611],
  splyw_bardo: [50.501, 16.7425],
  sky_walk_swieradow: [50.89999, 15.33719],
  wakepark_wroclaw: [51.140293, 16.934129],
  czarna_gora_bike_park: [50.260081, 16.819444],
  park_linowy_partynice: [51.057434, 16.996514],
  gory_sowie_trails: [50.680278, 16.485556],
  termy_cieplickie: [50.859713, 15.68269],
  malinowy_zdroj: [50.360833, 20.885278],
  suntago_relax: [51.987528, 20.458611],
  dr_irena_eris_polanica: [50.411493, 16.50275],
  czarny_potok_resort: [49.407602, 20.93224],
  bukovina_thermal_baths: [49.325182, 20.094169],
  glamping_izery: [50.969786, 15.461551],
  slowhop_wellness_bieszczady: [49.155178, 22.469003],
};

function mapsUrl(lat, lng) {
  const q = `${lat},${lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

const raw = JSON.parse(fs.readFileSync(file, "utf8"));

const missing = [];
for (const row of raw) {
  const f = fixes[row.id];
  if (!f) {
    missing.push(row.id);
    continue;
  }
  const [lat, lng] = f;
  row.lat = lat;
  row.lng = lng;
  row.google_maps_url = mapsUrl(lat, lng);
}

if (missing.length) {
  console.error("No fix entry for:", missing.join(", "));
  process.exit(1);
}

fs.writeFileSync(file, JSON.stringify(raw, null, 4) + "\n", "utf8");
console.log("Updated", raw.length, "rows in", file);
