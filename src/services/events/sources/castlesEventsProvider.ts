import type { Event } from "@/domain/events/types";

import type { EventsProvider } from "../types";

const MOCK: Event[] = [
  {
    id: "event_czocha_medieval_2026_05",
    title: "Medieval Night at Czocha Castle",
    description:
      "Torchlit courtyard, historical reenactments, and guided dungeon tours.",
    category: "medieval",
    startDate: "2026-05-10",
    endDate: "2026-05-11",
    lat: 51.030556,
    lng: 15.303611,
    placeId: "czocha_castle",
    sourceType: "mock_castle_calendar",
    tags: ["castle", "evening", "costumes"],
    dynamicSignals: { familyFriendly: true, likelyCrowded: true },
  },
  {
    id: "event_ksiaz_garden_2026_05",
    title: "Baroque Garden Concert Weekend",
    category: "concert",
    startDate: "2026-05-09",
    endDate: "2026-05-10",
    lat: 50.842211,
    lng: 16.291846,
    placeId: "ksiaz_castle",
    sourceType: "mock_castle_calendar",
    tags: ["music", "terraces"],
    dynamicSignals: { likelyCrowded: true, popularity: 0.82 },
  },
  {
    id: "event_grodno_family_2026_05",
    title: "Family Siege Stories & Craft Fair",
    category: "family",
    startDate: "2026-05-16",
    endDate: "2026-05-17",
    lat: 50.776389,
    lng: 16.408611,
    placeId: "grodno_castle",
    sourceType: "mock_castle_calendar",
    tags: ["kids", "workshops"],
    dynamicSignals: { familyFriendly: true },
  },
  {
    id: "event_bolkow_joust_2026_05",
    title: "Knights & Jesters Festival",
    category: "festival",
    startDate: "2026-05-23",
    endDate: "2026-05-24",
    lat: 50.921779,
    lng: 16.104167,
    placeId: "bolkow_castle",
    sourceType: "mock_castle_calendar",
    tags: ["joust", "medieval"],
    dynamicSignals: { likelyCrowded: true },
  },
];

export const castlesEventsProvider: EventsProvider = {
  id: "castles_mock",
  fetchEvents: async () => [...MOCK],
};
