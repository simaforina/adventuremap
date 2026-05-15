import type { WeatherContext } from "@/domain/weather/types";
import type { POI } from "@/domain/poi/types";

import { weatherCodeKind } from "./weatherCodes";
import { calculateWeatherScore } from "../scoring/calculateWeatherScore";

const RAIN_KINDS = new Set(["drizzle", "rain", "storm"]);
const STRONG_WIND_KMH = 40;
/** Afternoon threshold for “rain later” copy (local API hour strings). */
function parseHourFromIso(iso: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2})/.exec(iso);
  return m ? Number(m[4]) : 12;
}

export function isRainExpected(ctx: WeatherContext | undefined): boolean {
  if (!ctx) return false;
  if (ctx.conditions?.rainExpected) return true;
  const p = ctx.current.precipitationProbability;
  if (p != null && p >= 55) return true;
  const today = ctx.forecast?.[0];
  if (today != null && (today.precipitationProbabilityMax ?? 0) >= 55)
    return true;
  const kind = weatherCodeKind(ctx.current.weatherCode);
  return RAIN_KINDS.has(kind);
}

/** True if meaningful rain is likely after midday (rough “afternoon” hint). */
export function isRainLikelyAfterMidday(
  ctx: WeatherContext | undefined,
): boolean {
  if (!ctx?.forecast?.length) return false;
  // Open-Meteo daily max prob doesn’t give hour; use hourly would need extra fetch.
  // Heuristic: high late-day risk via current evening hourly would be ideal; use today's max prob + not totally clear morning.
  const prob = ctx.current.precipitationProbability ?? 0;
  const maxD = ctx.forecast[0]?.precipitationProbabilityMax ?? 0;
  if (maxD < 40 && prob < 40) return false;
  const hour = parseHourFromIso(ctx.current.timestamp);
  if (hour >= 15) return isRainExpected(ctx);
  return maxD >= 60 && weatherCodeKind(ctx.current.weatherCode) !== "clear";
}

export function isGoodHikingWeather(ctx: WeatherContext | undefined): boolean {
  return ctx?.conditions?.hikingFriendly === true;
}

export function isGoodLakeWeather(ctx: WeatherContext | undefined): boolean {
  if (!ctx) return false;
  return ctx.conditions?.lakeFriendly === true;
}

export type WeatherBadge = {
  emoji: string;
  label: string;
};

export function getWeatherBadge(
  place: POI,
  ctx: WeatherContext | undefined,
): WeatherBadge | null {
  if (!ctx) return null;

  const score = ctx.weatherScore ?? calculateWeatherScore(place, ctx);
  const rain = isRainExpected(ctx);
  const wind = ctx.current.windSpeed ?? 0;
  const dangerous = ctx.conditions?.dangerousWind === true;
  const temp = ctx.current.temperature;
  const kind = weatherCodeKind(ctx.current.weatherCode);

  if (place.category === "wellness" && rain && score >= 55) {
    return { emoji: "🌲", label: "Cozy forest weather" };
  }

  if (place.category === "mountain" || place.category === "active_leisure") {
    if (dangerous || wind >= STRONG_WIND_KMH) {
      return { emoji: "💨", label: "Strong wind warning" };
    }
    if (!rain && kind === "clear" && score >= 70) {
      return { emoji: "☀️", label: "Great hiking weather" };
    }
    if (isRainLikelyAfterMidday(ctx) && !rain) {
      return { emoji: "🌧", label: "Rain expected later today" };
    }
    if (rain) {
      return { emoji: "🌧", label: "Rain expected — check forecast" };
    }
  }

  if (place.category === "lake") {
    if (!rain && temp >= 18 && (kind === "clear" || kind === "cloudy")) {
      return { emoji: "🏖", label: "Perfect lake weather" };
    }
    if (rain) {
      return { emoji: "🌧", label: "Wet — less ideal for the lake" };
    }
  }

  if (score >= 72 && !rain) {
    return { emoji: "☀️", label: "Lovely conditions" };
  }
  if (rain) {
    return { emoji: "🌧", label: "Rain in the forecast" };
  }

  return { emoji: "🌤", label: "Mixed conditions" };
}

export function getWeatherSeverity(
  ctx: WeatherContext | undefined,
): import("@/domain/weather/types").WeatherSeverity {
  if (!ctx) return "unknown";
  const score = ctx.weatherScore ?? 50;
  if (ctx.conditions?.dangerousWind) return "poor";
  if (ctx.conditions?.rainExpected && score < 45) return "poor";
  if (score <= 42) return "poor";
  if (score >= 68 && !ctx.conditions?.rainExpected) return "ideal";
  return "mixed";
}
