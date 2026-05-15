import type { CurrentWeather, ForecastDay } from "@/domain/weather/types";

const OPEN_METEO = "https://api.open-meteo.com/v1/forecast";

type OmCurrent = {
  time: string;
  temperature_2m?: number;
  apparent_temperature?: number;
  weather_code?: number;
  wind_speed_10m?: number;
  relative_humidity_2m?: number;
  is_day?: number;
};

type OmDaily = {
  time: string[];
  weather_code?: number[];
  temperature_2m_max?: number[];
  temperature_2m_min?: number[];
  precipitation_probability_max?: number[];
  wind_speed_10m_max?: number[];
};

type OmHourly = {
  time: string[];
  precipitation_probability?: (number | null)[];
};

export type OpenMeteoBundle = {
  current: CurrentWeather;
  forecast: ForecastDay[];
};

function nearestHourlyPrecipProb(
  hourly: OmHourly | undefined,
  currentTime: string,
): number | undefined {
  if (!hourly?.time?.length || !hourly.precipitation_probability?.length)
    return undefined;
  let bestIdx = 0;
  let bestDelta = Infinity;
  const t0 = Date.parse(currentTime);
  if (Number.isNaN(t0)) return undefined;
  for (let i = 0; i < hourly.time.length; i++) {
    const t = Date.parse(hourly.time[i]);
    if (Number.isNaN(t)) continue;
    const d = Math.abs(t - t0);
    if (d < bestDelta) {
      bestDelta = d;
      bestIdx = i;
    }
  }
  const v = hourly.precipitation_probability[bestIdx];
  return v == null ? undefined : v;
}

function parseDaily(d: OmDaily): ForecastDay[] {
  if (!d.time?.length) return [];
  const n = d.time.length;
  const out: ForecastDay[] = [];
  for (let i = 0; i < n; i++) {
    const date = d.time[i];
    const tMax = d.temperature_2m_max?.[i];
    const tMin = d.temperature_2m_min?.[i];
    const code = d.weather_code?.[i];
    if (tMax == null || tMin == null || code == null) continue;
    out.push({
      date,
      tempMin: tMin,
      tempMax: tMax,
      weatherCode: code,
      precipitationProbabilityMax: d.precipitation_probability_max?.[i] ?? undefined,
      windSpeedMax: d.wind_speed_10m_max?.[i] ?? undefined,
    });
  }
  return out;
}

export async function fetchOpenMeteoForecast(
  lat: number,
  lng: number,
  signal?: AbortSignal,
): Promise<OpenMeteoBundle> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    current: [
      "temperature_2m",
      "apparent_temperature",
      "weather_code",
      "wind_speed_10m",
      "relative_humidity_2m",
      "is_day",
    ].join(","),
    hourly: "precipitation_probability",
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_probability_max",
      "wind_speed_10m_max",
    ].join(","),
    forecast_days: "5",
    timezone: "auto",
  });

  const url = `${OPEN_METEO}?${params.toString()}`;
  const res = await fetch(url, { signal, cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Open-Meteo HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    current?: OmCurrent;
    daily?: OmDaily;
    hourly?: OmHourly;
  };

  const cur = json.current;
  if (!cur?.time || cur.temperature_2m == null || cur.weather_code == null) {
    throw new Error("Open-Meteo: missing current fields");
  }

  const precip = nearestHourlyPrecipProb(json.hourly, cur.time);

  const current: CurrentWeather = {
    timestamp: cur.time,
    temperature: cur.temperature_2m,
    apparentTemperature: cur.apparent_temperature,
    weatherCode: cur.weather_code,
    windSpeed: cur.wind_speed_10m,
    humidity: cur.relative_humidity_2m,
    isDay: cur.is_day === undefined ? undefined : cur.is_day === 1,
    precipitationProbability: precip,
  };

  const forecast = parseDaily(json.daily ?? { time: [] });

  return { current, forecast };
}
