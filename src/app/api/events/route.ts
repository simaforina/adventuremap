import { NextResponse } from "next/server";

import { loadEventsCached } from "@/services/events/eventCache";
import { filterEventsForRegionalPois } from "@/services/events/regionFilter";
import { defaultMockRepository } from "@/services/poi/mockRepository";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const voivodeshipId = searchParams.get("voivodeship") ?? undefined;
    const all = await loadEventsCached();
    if (!voivodeshipId) {
      return NextResponse.json({ events: all });
    }
    const pois = await defaultMockRepository.listPois({ voivodeshipId });
    const events = filterEventsForRegionalPois(all, pois);
    return NextResponse.json({ events });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { events: [], error: "events_unavailable" },
      { status: 500 },
    );
  }
}
