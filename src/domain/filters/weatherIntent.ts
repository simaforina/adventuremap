function normalize(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Keyword-only weather intent. Chain after stripping: pass `residualText` into
 * {@link parseEventSearchIntent}.
 * TODO: semantic weather search (natural phrasing / embeddings).
 */
export type WeatherSearchIntent = {
  residualText: string;
  /** User asked for generally fair outdoor conditions */
  wantsGoodWeather: boolean;
  /** Prefer little or no meaningful rain */
  wantsNoRain: boolean;
  /** Focus on sunny, swim-friendly lake days */
  wantsIdealLakeWeather: boolean;
  /** Embrace rain for spa / thermal “cozy” trips */
  wantsWellnessRainyMood: boolean;
  /** Elevate better `weatherScore` in result ordering */
  boostByWeatherScore: boolean;
};

export function parseWeatherSearchIntent(raw: string): WeatherSearchIntent {
  let s = normalize(raw);

  let wantsGoodWeather = false;
  let wantsNoRain = false;
  let wantsIdealLakeWeather = false;
  let wantsWellnessRainyMood = false;
  let boostByWeatherScore = false;

  const strip = (re: RegExp, fn?: () => void) => {
    const next = s.replace(re, " ").trim();
    if (next !== s) {
      fn?.();
      s = next;
    }
  };

  strip(
    /\bwellness\b.*\b(rain|rainy|wet)\b|\b(rain|rainy)\b.*\bwellness\b|\bspa\b.*\b(rain|rainy)\b|\bcozy\b.*\b(rain|rainy)\b/gi,
    () => {
      wantsWellnessRainyMood = true;
    },
  );

  strip(
    /\bno rain\b|\bwithout rain\b|\bdry (weather|day|hike|hiking)\b|\brain-?free\b|\bavoid rain\b/gi,
    () => {
      wantsNoRain = true;
      boostByWeatherScore = true;
    },
  );

  strip(
    /\bsunny lakes?\b|\blake weather\b|\bperfect lake\b|\bbeach weather\b|\bswim weather\b/gi,
    () => {
      wantsIdealLakeWeather = true;
      wantsGoodWeather = true;
      boostByWeatherScore = true;
    },
  );

  strip(
    /\bgood weather\b|\bgreat weather\b|\bnice weather\b|\bfair weather\b|\bbeautiful weather\b|\bideal conditions\b/gi,
    () => {
      wantsGoodWeather = true;
      boostByWeatherScore = true;
    },
  );

  strip(/\bsunny\b|\bclear skies?\b|\bblue skies?\b/gi, () => {
    wantsGoodWeather = true;
  });

  strip(/\brainy wellness\b|\bwellness in (the )?rain\b/gi, () => {
    wantsWellnessRainyMood = true;
  });

  const residualText = normalize(s);

  return {
    residualText,
    wantsGoodWeather,
    wantsNoRain,
    wantsIdealLakeWeather,
    wantsWellnessRainyMood,
    boostByWeatherScore:
      boostByWeatherScore || wantsGoodWeather || wantsNoRain,
  };
}
