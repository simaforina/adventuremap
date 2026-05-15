import type { ForecastDay, WeatherContext } from "@/domain/weather/types";
import type { PoiCategory } from "@/domain/categories/types";
import type { POI } from "@/domain/poi/types";

import { weatherCodeKind } from "../utils/weatherCodes";

const STRONG_WIND_KMH = 40;
const RAIN_PROB_LIKELY = 50;

/**
 * Heuristic outdoor comfort for scoring — category adjusts how rain/wind/sun matter.
 * TODO: emotional weather scoring (mood-matched recommendations).
 * TODO: restoration weather index (recovery / nature therapy lens).
 * TODO: personalized weather recommendations (user prefs, mobility, allergies).
 */
export function calculateWeatherScore(
  place: POI,
  ctx: WeatherContext,
): number {
  const { current, forecast } = ctx;
  const wind = current.windSpeed ?? 0;
  const prob = current.precipitationProbability;
  const maxProbToday = forecast?.[0]?.precipitationProbabilityMax;
  const rainSignal = Math.max(prob ?? 0, maxProbToday ?? 0);
  const kind = weatherCodeKind(current.weatherCode);
  const isRainish =
    ["drizzle", "rain", "storm"].includes(kind) || rainSignal >= RAIN_PROB_LIKELY;

  let score = 72;

  const cat: PoiCategory = place.category;

  if (cat === "mountain" || cat === "active_leisure") {
    if (isRainish) score -= 28;
    if (wind >= STRONG_WIND_KMH) score -= 22;
    if (kind === "clear" || kind === "cloudy") score += 8;
    if (kind === "storm") score -= 20;
  } else if (cat === "lake") {
    if (isRainish) score -= 35;
    if (wind >= STRONG_WIND_KMH) score -= 10;
    if (current.temperature >= 20 && (kind === "clear" || kind === "cloudy"))
      score += 14;
    if (current.temperature < 12) score -= 8;
  } else if (cat === "wellness") {
    if (isRainish) score += 6; // cozy / thermal vibe
    if (kind === "storm" || wind >= STRONG_WIND_KMH) score -= 12;
    if (kind === "clear") score += 4;
  } else {
    if (isRainish) score -= 18;
    if (wind >= STRONG_WIND_KMH) score -= 10;
  }

  score -= Math.min(22, Math.round(rainSignal / 5));

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function deriveWeatherConditions(
  place: POI,
  current: WeatherContext["current"],
  forecast?: ForecastDay[],
): WeatherContext["conditions"] {
  const wind = current.windSpeed ?? 0;
  const prob = current.precipitationProbability;
  const maxProb = forecast?.[0]?.precipitationProbabilityMax;
  const rainSignal = Math.max(prob ?? 0, maxProb ?? 0);
  const kind = weatherCodeKind(current.weatherCode);
  const rainExpected =
    ["drizzle", "rain", "storm"].includes(kind) || rainSignal >= RAIN_PROB_LIKELY;

  const dangerousWind = wind >= STRONG_WIND_KMH;

  let hikingFriendly =
    !rainExpected &&
    !dangerousWind &&
    kind !== "storm" &&
    (kind === "clear" || kind === "cloudy" || kind === "fog");

  let lakeFriendly =
    !rainExpected &&
    current.temperature >= 16 &&
    kind !== "storm" &&
    wind < STRONG_WIND_KMH;

  if (place.category === "wellness") {
    hikingFriendly = false;
    lakeFriendly = false;
  }

  return {
    rainExpected,
    dangerousWind,
    hikingFriendly,
    lakeFriendly,
  };
}
