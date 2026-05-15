/**
 * Shared weather model for POI runtime enrichment and UI.
 * Data is loaded from Open-Meteo (no API key).
 */

export interface CurrentWeather {
  temperature: number;
  apparentTemperature?: number;

  weatherCode: number;

  windSpeed?: number;
  humidity?: number;

  isDay?: boolean;

  precipitationProbability?: number;

  timestamp: string;
}

export interface ForecastDay {
  date: string;

  tempMin: number;
  tempMax: number;

  weatherCode: number;

  precipitationProbabilityMax?: number;
  windSpeedMax?: number;
}

export interface WeatherContext {
  current: CurrentWeather;

  forecast?: ForecastDay[];

  weatherScore?: number;

  conditions?: {
    hikingFriendly?: boolean;
    lakeFriendly?: boolean;
    rainExpected?: boolean;
    dangerousWind?: boolean;
  };
}

export type WeatherSeverity = "ideal" | "mixed" | "poor" | "unknown";
