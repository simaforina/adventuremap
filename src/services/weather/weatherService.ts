import type { WeatherContext } from "@/domain/weather/types";
import type { POI } from "@/domain/poi/types";

import { fetchOpenMeteoForecast } from "./api/openMeteo";
import {
  cacheGetCurrent,
  cacheGetForecast,
  cacheSetCurrent,
  cacheSetForecast,
} from "./cache/weatherCache";
import type { CurrentWeather, ForecastDay } from "@/domain/weather/types";
import {
  calculateWeatherScore,
  deriveWeatherConditions,
} from "./scoring/calculateWeatherScore";

async function loadBundle(
  lat: number,
  lng: number,
  signal?: AbortSignal,
): Promise<{ current: CurrentWeather; forecast: ForecastDay[] }> {
  const hitC = cacheGetCurrent<CurrentWeather>(lat, lng);
  const hitF = cacheGetForecast<ForecastDay[]>(lat, lng);
  if (hitC && hitF) {
    return { current: hitC, forecast: hitF };
  }
  const bundle = await fetchOpenMeteoForecast(lat, lng, signal);
  cacheSetCurrent(lat, lng, bundle.current);
  cacheSetForecast(lat, lng, bundle.forecast);
  return bundle;
}

export async function getCurrentWeather(
  lat: number,
  lng: number,
  signal?: AbortSignal,
): Promise<CurrentWeather | null> {
  try {
    const { current } = await loadBundle(lat, lng, signal);
    return current;
  } catch {
    return null;
  }
}

export async function getForecast(
  lat: number,
  lng: number,
  signal?: AbortSignal,
): Promise<ForecastDay[] | null> {
  try {
    const { forecast } = await loadBundle(lat, lng, signal);
    return forecast;
  } catch {
    return null;
  }
}

export function buildWeatherContext(
  place: POI,
  current: CurrentWeather,
  forecast: ForecastDay[],
): WeatherContext {
  const conditions = deriveWeatherConditions(place, current, forecast);
  const base: WeatherContext = {
    current,
    forecast,
    conditions,
  };
  return {
    ...base,
    weatherScore: calculateWeatherScore(place, base),
  };
}

export async function getWeatherForPlace(
  place: POI,
  signal?: AbortSignal,
): Promise<WeatherContext | null> {
  try {
    const { current, forecast } = await loadBundle(place.lat, place.lng, signal);
    return buildWeatherContext(place, current, forecast);
  } catch {
    return null;
  }
}

/**
 * Loads weather for many POIs with bounded parallelism (Open-Meteo is keyless but politeness matters).
 */
export async function batchLoadWeather(
  places: POI[],
  options?: { concurrency?: number; signal?: AbortSignal },
): Promise<Map<string, WeatherContext | null>> {
  const out = new Map<string, WeatherContext | null>();
  const conc = Math.max(1, options?.concurrency ?? 4);
  const signal = options?.signal;

  for (let i = 0; i < places.length; i += conc) {
    const chunk = places.slice(i, i + conc);
    const results = await Promise.all(
      chunk.map((p) => getWeatherForPlace(p, signal)),
    );
    chunk.forEach((p, j) => {
      out.set(p.id, results[j] ?? null);
    });
  }
  return out;
}
