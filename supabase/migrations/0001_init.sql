-- Weekend Escape Poland — initial schema (MVP).
-- Enable PostGIS later for authoritative point-in-polygon + spatial POI queries:
--   create extension if not exists postgis;
--   add geometry columns + GiST index; resolve voivodeship with ST_Contains.

create table if not exists public.pois (
  id text primary key,
  name text not null,
  category text not null,
  lat double precision not null,
  lng double precision not null,
  tags text[] not null default '{}',
  voivodeship_id text not null,
  seasonality jsonb,
  dynamic_data jsonb,
  popularity smallint,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index if not exists pois_voivodeship_category_idx
  on public.pois (voivodeship_id, category);

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null,
  poi_id text not null references public.pois (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, poi_id)
);

comment on table public.favorites is 'user_id null = anonymous MVP; wire auth later.';

-- Future placeholders (documented only):
-- routes, subscriptions, partner_listings
