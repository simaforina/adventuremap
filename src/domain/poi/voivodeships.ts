export type VoivodeshipId =
  | "dolnoslaskie"
  | "kujawsko-pomorskie"
  | "lubelskie"
  | "lubuskie"
  | "lodzkie"
  | "malopolskie"
  | "mazowieckie"
  | "opolskie"
  | "podkarpackie"
  | "podlaskie"
  | "pomorskie"
  | "slaskie"
  | "swietokrzyskie"
  | "warminsko-mazurskie"
  | "wielkopolskie"
  | "zachodniopomorskie";

export type Voivodeship = {
  id: VoivodeshipId;
  namePl: string;
  nameEn: string;
};

export const VOIVODESHIPS: readonly Voivodeship[] = [
  { id: "dolnoslaskie", namePl: "dolnośląskie", nameEn: "Lower Silesia" },
  { id: "kujawsko-pomorskie", namePl: "kujawsko-pomorskie", nameEn: "Kuyavian-Pomeranian" },
  { id: "lubelskie", namePl: "lubelskie", nameEn: "Lublin" },
  { id: "lubuskie", namePl: "lubuskie", nameEn: "Lubusz" },
  { id: "lodzkie", namePl: "łódzkie", nameEn: "Łódź" },
  { id: "malopolskie", namePl: "małopolskie", nameEn: "Lesser Poland" },
  { id: "mazowieckie", namePl: "mazowieckie", nameEn: "Masovia" },
  { id: "opolskie", namePl: "opolskie", nameEn: "Opole" },
  { id: "podkarpackie", namePl: "podkarpackie", nameEn: "Subcarpathian" },
  { id: "podlaskie", namePl: "podlaskie", nameEn: "Podlaskie" },
  { id: "pomorskie", namePl: "pomorskie", nameEn: "Pomeranian" },
  { id: "slaskie", namePl: "śląskie", nameEn: "Silesian" },
  { id: "swietokrzyskie", namePl: "świętokrzyskie", nameEn: "Holy Cross" },
  { id: "warminsko-mazurskie", namePl: "warmińsko-mazurskie", nameEn: "Warmian-Masurian" },
  { id: "wielkopolskie", namePl: "wielkopolskie", nameEn: "Greater Poland" },
  { id: "zachodniopomorskie", namePl: "zachodniopomorskie", nameEn: "West Pomeranian" },
] as const;

/** Keys match `properties.nazwa` in `public/geo/voivodeships/poland-voivodeships.geojson`. */
export const GEOJSON_NAZWA_TO_ID: Record<string, VoivodeshipId> = {
  "dolnośląskie": "dolnoslaskie",
  "kujawsko-pomorskie": "kujawsko-pomorskie",
  lubelskie: "lubelskie",
  lubuskie: "lubuskie",
  "łódzkie": "lodzkie",
  "małopolskie": "malopolskie",
  mazowieckie: "mazowieckie",
  opolskie: "opolskie",
  podkarpackie: "podkarpackie",
  podlaskie: "podlaskie",
  pomorskie: "pomorskie",
  "śląskie": "slaskie",
  "świętokrzyskie": "swietokrzyskie",
  "warmińsko-mazurskie": "warminsko-mazurskie",
  wielkopolskie: "wielkopolskie",
  zachodniopomorskie: "zachodniopomorskie",
};

export function voivodeshipIdFromGeoNazwa(
  nazwa: string | undefined,
): VoivodeshipId | null {
  if (!nazwa) return null;
  return GEOJSON_NAZWA_TO_ID[nazwa] ?? null;
}

export function getVoivodeshipById(id: VoivodeshipId): Voivodeship | undefined {
  return VOIVODESHIPS.find((v) => v.id === id);
}

export function isVoivodeshipId(id: string): id is VoivodeshipId {
  return VOIVODESHIPS.some((v) => v.id === id);
}
