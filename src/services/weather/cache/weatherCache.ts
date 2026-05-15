const currentWeatherTtlMs = 15 * 60 * 1000;
const forecastTtlMs = 60 * 60 * 1000;

type CacheEntry<T> = { value: T; expiresAt: number };

function nowMs(): number {
  return Date.now();
}

function makeKey(kind: "current" | "forecast", lat: number, lng: number): string {
  return `${kind}:${lat.toFixed(4)}:${lng.toFixed(4)}`;
}

/** In-memory TTL cache — per browser tab / server instance. */
const currentStore = new Map<string, CacheEntry<unknown>>();
const forecastStore = new Map<string, CacheEntry<unknown>>();

export function cacheGetCurrent<T>(lat: number, lng: number): T | null {
  const k = makeKey("current", lat, lng);
  const hit = currentStore.get(k) as CacheEntry<T> | undefined;
  if (!hit || hit.expiresAt <= nowMs()) {
    if (hit) currentStore.delete(k);
    return null;
  }
  return hit.value;
}

export function cacheSetCurrent<T>(lat: number, lng: number, value: T): void {
  const k = makeKey("current", lat, lng);
  currentStore.set(k, { value, expiresAt: nowMs() + currentWeatherTtlMs });
}

export function cacheGetForecast<T>(lat: number, lng: number): T | null {
  const k = makeKey("forecast", lat, lng);
  const hit = forecastStore.get(k) as CacheEntry<T> | undefined;
  if (!hit || hit.expiresAt <= nowMs()) {
    if (hit) forecastStore.delete(k);
    return null;
  }
  return hit.value;
}

export function cacheSetForecast<T>(lat: number, lng: number, value: T): void {
  const k = makeKey("forecast", lat, lng);
  forecastStore.set(k, { value, expiresAt: nowMs() + forecastTtlMs });
}

export function weatherCacheStats(): {
  currentEntries: number;
  forecastEntries: number;
} {
  return {
    currentEntries: currentStore.size,
    forecastEntries: forecastStore.size,
  };
}
