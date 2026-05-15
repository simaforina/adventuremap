# Weekend Escape Poland

Next.js app for browsing weekend POIs on a Leaflet map, scoped by Polish voivodeship, with mock data and a deterministic mock “AI” search layer.

## Requirements

- **Node.js** 20+ (LTS recommended)
- **npm** (or `pnpm` / `yarn` if you prefer)

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Allow location when prompted to resolve voivodeship via bundled GeoJSON + Turf, or pick a region from the dialog. Filters, the 20-marker result policy, mock AI search, and POI details use the current MVP stack.

## Scripts

| Command       | Description              |
| ------------- | ------------------------ |
| `npm run dev` | Next.js dev (Turbopack)  |
| `npm run build` | Production build      |
| `npm run start` | Run production server   |
| `npm run lint`  | ESLint                  |

## Data and map assets

- **Mock POIs**: `src/domain/poi/mock-dolnoslaskie.json` (Lower Silesia). Each row uses **approximate real-world coordinates** for that name (spread across the voivodeship for map demos). Served via `GET /api/pois`.
- **Voivodeship boundaries**: `public/geo/voivodeships/poland-voivodeships.geojson` — simplified polygons from [ppatrzyk/polska-geojson](https://github.com/ppatrzyk/polska-geojson) (`wojewodztwa-min`). Client-side point-in-polygon uses [Turf](https://turfjs.org/); near borders simplified geometry can misclassify — production upgrade is **PostGIS** `ST_Contains` (see migration comments).

## OSM tiles

Default tiles are OpenStreetMap’s public endpoint. Follow the [OSMF tile usage policy](https://operations.osmfoundation.org/policies/tiles/); for production traffic use a commercial CDN (Thunderforest, MapTiler, etc.) and set `NEXT_PUBLIC_MAP_TILE_URL` if you add support in code.

## Supabase (optional)

Schema stub: `supabase/migrations/0001_init.sql`.

```bash
# If using Supabase CLI locally:
supabase start
supabase db reset   # applies migrations (+ seed if configured)
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` when you replace the mock repository with a typed Supabase client.

## Future work

- Swap **MockAISearchProvider** for an OpenAI (or other) provider behind `POST /api/ai/search`.
- **PostGIS** for voivodeship resolution and spatial POI queries.
- Auth + synced favorites (see `favorites` table stub).
- Partner listings and richer dynamic layers.

## License

Third-party data and libraries (OSM, GeoJSON sources, Leaflet, react-leaflet, etc.) remain under their respective licenses. Confirm **react-leaflet** / **vaul** licensing fits your organization before production.
