import type { Event } from "@/domain/events/types";

import type { EventsProvider } from "../types";

const MOCK: Event[] = [
  {
    id: "event_termy_cieplickie_wellness_2026_05",
    title: "Thermal Evening: Sauna & Spa Rituals",
    category: "wellness",
    startDate: "2026-05-08",
    endDate: "2026-05-09",
    lat: 50.859713,
    lng: 15.68269,
    placeId: "termy_cieplickie",
    sourceType: "mock_wellness_chain",
    tags: ["spa", "sauna"],
    dynamicSignals: { popularity: 0.71, likelyCrowded: false },
  },
  {
    id: "event_malinowy_zdroj_yoga_2026_05",
    title: "Weekend Yoga & Mineral Pools",
    description: "Slow mornings, guided meditation, and long soaks.",
    category: "wellness",
    startDate: "2026-05-15",
    endDate: "2026-05-17",
    lat: 50.360833,
    lng: 20.885278,
    placeId: "malinowy_zdroj",
    sourceType: "mock_wellness_chain",
    tags: ["yoga", "retreat"],
    dynamicSignals: { familyFriendly: false },
  },
  {
    id: "event_bukovina_seasonal_2026_05",
    title: "Spring Recovery Weekend",
    category: "seasonal",
    startDate: "2026-05-22",
    endDate: "2026-05-24",
    lat: 49.325182,
    lng: 20.094169,
    placeId: "bukovina_thermal_baths",
    sourceType: "mock_wellness_chain",
    tags: ["spring", "detox"],
    dynamicSignals: { popularity: 0.65 },
  },
  {
    id: "event_dr_irenis_polanica_spa_2026_05",
    title: "May Spa Escape — Facials & Brine Baths",
    category: "wellness",
    startDate: "2026-05-10",
    lat: 50.411493,
    lng: 16.50275,
    placeId: "dr_irena_eris_polanica",
    sourceType: "mock_wellness_chain",
    tags: ["beauty", "brine"],
  },
];

export const wellnessEventsProvider: EventsProvider = {
  id: "wellness_mock",
  fetchEvents: async () => [...MOCK],
};
