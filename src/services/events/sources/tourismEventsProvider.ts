import type { Event } from "@/domain/events/types";

import type { EventsProvider } from "../types";

const MOCK: Event[] = [
  {
    id: "event_wroclaw_market_2026_05",
    title: "Lower Silesian Artisan Market",
    category: "market",
    startDate: "2026-05-09",
    endDate: "2026-05-10",
    lat: 51.11,
    lng: 17.032,
    sourceUrl: "https://example.com/markets/wroclaw",
    sourceType: "mock_regional_tourism_board",
    tags: ["craft", "local food"],
    dynamicSignals: { likelyCrowded: true, popularity: 0.88 },
  },
  {
    id: "event_sniezka_trail_race_2026_05",
    title: "Summit Trail Challenge",
    category: "sport",
    startDate: "2026-05-17",
    lat: 50.736,
    lng: 15.739,
    placeId: "sniezka",
    sourceType: "mock_regional_tourism_board",
    tags: ["trail", "mountain"],
  },
  {
    id: "event_jezioro_bystrzyckie_food_2026_05",
    title: "Lakeside Food Truck Round-up",
    category: "food",
    startDate: "2026-05-08",
    endDate: "2026-05-08",
    lat: 50.784,
    lng: 16.265,
    placeId: "jezioro_bystrzyckie",
    sourceType: "mock_regional_tourism_board",
    tags: ["food truck", "sunset"],
    dynamicSignals: { familyFriendly: true },
  },
  {
    id: "event_energylandia_family_2026_05",
    title: "Family Festival — Parades & Fireworks",
    category: "family",
    startDate: "2026-05-30",
    endDate: "2026-05-31",
    lat: 50.001,
    lng: 19.408,
    placeId: "energylandia",
    sourceType: "mock_regional_tourism_board",
    tags: ["theme park", "evening"],
    dynamicSignals: { familyFriendly: true, likelyCrowded: true },
  },
  {
    id: "event_moszna_romantic_2026_05",
    title: "Palace Gardens Spring Fair",
    category: "festival",
    startDate: "2026-05-12",
    endDate: "2026-05-13",
    lat: 50.898,
    lng: 17.562,
    placeId: "moszna_castle",
    sourceType: "mock_regional_tourism_board",
    tags: ["gardens", "flowers"],
  },
];

export const tourismEventsProvider: EventsProvider = {
  id: "tourism_mock",
  fetchEvents: async () => [...MOCK],
};
