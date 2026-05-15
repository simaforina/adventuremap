import { NextResponse } from "next/server";

import { defaultMockRepository } from "@/services/poi/mockRepository";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const voivodeshipId = searchParams.get("voivodeship") ?? undefined;
  const bbox = searchParams.get("bbox") ?? undefined;
  const categories = searchParams
    .get("categories")
    ?.split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const pois = await defaultMockRepository.listPois({
    voivodeshipId,
    bbox,
    categories,
  });

  return NextResponse.json({ pois });
}
