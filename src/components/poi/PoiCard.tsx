"use client";

import Image from "next/image";
import { MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { poiDynamicBadgeLabels } from "@/domain/events/poiBadges";
import type { Event } from "@/domain/events/types";
import type { POI } from "@/domain/poi/types";
import { getCategoryDefinition } from "@/domain/categories/registry";
import { EVENT_CATEGORY_REGISTRY } from "@/domain/filters/eventCategories";
import { weatherCodeToDescription } from "@/services/weather/utils/weatherCodes";
import { getWeatherBadge } from "@/services/weather/utils/weatherHelpers";

import { FavoriteButton } from "./FavoriteButton";

type Props = {
  poi: POI;
  distanceKm?: number | null;
  /** True while Open-Meteo request in flight for this drawer. */
  weatherLoading?: boolean;
};

function eventCategoryEmoji(cat: Event["category"]): string {
  return EVENT_CATEGORY_REGISTRY.find((c) => c.id === cat)?.emoji ?? "📌";
}

function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function googleMapsHref(poi: POI): string {
  const raw = poi.dynamicData?.google_maps_url;
  if (typeof raw === "string" && raw.trim().length > 0) return raw.trim();
  const q = encodeURIComponent(`${poi.lat},${poi.lng}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function PoiCard({ poi, distanceKm, weatherLoading }: Props) {
  const cat = getCategoryDefinition(poi.category);
  const eventBadges = poiDynamicBadgeLabels(poi);
  const wx = poi.dynamicContext?.weather;
  const wxBadge = getWeatherBadge(poi, wx);
  const legacyWeather =
    poi.dynamicData && typeof poi.dynamicData.weather === "string"
      ? poi.dynamicData.weather
      : null;

  const activeEvents = poi.dynamicContext?.activeEvents ?? [];
  const sortedEvents = [...activeEvents].sort((a, b) =>
    a.startDate.localeCompare(b.startDate),
  );

  const imageUrl = poi.metadata?.imageUrl;
  const mapsHref = googleMapsHref(poi);

  const detailBody = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-xl font-semibold leading-tight text-foreground">
            {poi.name}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="secondary">{cat?.labelEn ?? poi.category}</Badge>
            {eventBadges.map((label, i) => (
              <Badge
                key={`${poi.id}-ev-${i}`}
                variant="outline"
                className="border-violet-200 bg-violet-50 text-violet-950 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-50"
              >
                {label}
              </Badge>
            ))}
            {wxBadge ?
              <Badge
                variant="outline"
                className="border-sky-200 bg-sky-50 text-sky-950 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-50"
              >
                {wxBadge.emoji} {wxBadge.label}
              </Badge>
            : null}
            {distanceKm != null ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {distanceKm.toFixed(1)} km
              </span>
            ) : null}
          </div>
        </div>
        <FavoriteButton poiId={poi.id} />
      </div>
      {weatherLoading ?
        <p className="text-xs text-muted-foreground">Loading live weather…</p>
      : null}
      {wx ?
        <div className="space-y-1.5 rounded-md border border-border/60 bg-muted/40 px-3 py-2 text-sm">
          <p>
            <span className="font-medium text-foreground">Now:</span>{" "}
            {Math.round(wx.current.temperature)}°C
            {wx.current.apparentTemperature != null ?
              ` (feels ${Math.round(wx.current.apparentTemperature)}°C)`
            : null}
            {" · "}
            {weatherCodeToDescription(wx.current.weatherCode)}
          </p>
          {wx.forecast && wx.forecast.length > 0 ?
            <p className="text-xs text-muted-foreground">
              Today {Math.round(wx.forecast[0].tempMin)}–
              {Math.round(wx.forecast[0].tempMax)}°C
              {wx.forecast[1] ?
                <>
                  {" · "}next {Math.round(wx.forecast[1].tempMin)}–
                  {Math.round(wx.forecast[1].tempMax)}°C
                </>
              : null}
            </p>
          : null}
          {wx.weatherScore != null ?
            <p className="text-xs text-muted-foreground">
              Trip weather score:{" "}
              <span className="font-medium text-foreground">{wx.weatherScore}</span>
              /100
            </p>
          : null}
        </div>
      : legacyWeather ?
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Weather note:</span>{" "}
          {legacyWeather}
        </p>
      : null}
      {sortedEvents.length > 0 ? (
        <>
          <Separator />
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Events here
            </p>
            {sortedEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-md border border-violet-200/80 bg-violet-50/50 px-3 py-2.5 text-sm dark:border-violet-900/60 dark:bg-violet-950/30"
              >
                <p className="font-medium leading-snug text-foreground">
                  {eventCategoryEmoji(ev.category)} {ev.title}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {ev.startDate}
                  {ev.endDate && ev.endDate !== ev.startDate
                    ? ` – ${ev.endDate}`
                    : ""}
                  {ev.sourceType ?
                    <span> · {ev.sourceType.replace(/^mock_/, "")}</span>
                  : null}
                </p>
                {ev.description ?
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {ev.description}
                  </p>
                : null}
                {ev.tags && ev.tags.length > 0 ?
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    <span className="font-medium text-foreground">Tags:</span>{" "}
                    {ev.tags.join(", ")}
                  </p>
                : null}
                {ev.dynamicSignals ?
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {ev.dynamicSignals.familyFriendly ?
                      <span>Family-friendly · </span>
                    : null}
                    {ev.dynamicSignals.likelyCrowded ?
                      <span>Crowded likely · </span>
                    : null}
                    {ev.dynamicSignals.popularity != null ?
                      <span>
                        Popularity{" "}
                        {(ev.dynamicSignals.popularity * 100).toFixed(0)}%
                      </span>
                    : null}
                  </p>
                : null}
              </div>
            ))}
          </div>
        </>
      ) : null}
      {poi.metadata?.description ? (
        <p className="text-sm leading-relaxed text-muted-foreground">
          {poi.metadata.description}
        </p>
      ) : null}
      {poi.tags.length > 0 ? (
        <>
          <Separator />
          <div className="flex flex-wrap gap-1.5">
            {poi.tags.map((t) => (
              <Badge key={t} variant="outline" className="font-normal">
                {t}
              </Badge>
            ))}
          </div>
        </>
      ) : null}
      {poi.metadata?.website ? (
        <a
          href={poi.metadata.website}
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          Website
        </a>
      ) : null}
      <a
        href={mapsHref}
        className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        target="_blank"
        rel="noreferrer"
      >
        Open in Google maps
      </a>
    </>
  );

  return (
    <div className="w-full px-4 pt-3 pb-4">
      {imageUrl ?
        <div className="flex max-h-[min(72dvh,calc(85dvh-7rem))] min-h-0 flex-row items-start gap-4 overflow-y-auto">
          <div className="relative aspect-[4/3] w-[30%] min-w-[5rem] shrink-0 overflow-hidden rounded-md border border-border/60 bg-muted">
            <Image
              src={imageUrl}
              alt={`Photo preview: ${poi.name}`}
              fill
              className="object-cover object-left-top"
              sizes="(max-width: 768px) 30vw, 220px"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-stretch gap-3 text-left">
            {detailBody}
          </div>
        </div>
      : <div className="flex flex-col gap-3">{detailBody}</div>}
    </div>
  );
}

export function distanceFromRefKm(
  poi: POI,
  ref: { lat: number; lng: number } | null,
): number | null {
  if (!ref) return null;
  return haversineKm(ref.lat, ref.lng, poi.lat, poi.lng);
}
