import { NextResponse } from "next/server";

import { defaultMockAiProvider } from "@/services/ai/mockProvider";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const prompt =
    typeof body === "object" &&
    body !== null &&
    "prompt" in body &&
    typeof (body as { prompt: unknown }).prompt === "string"
      ? (body as { prompt: string }).prompt
      : "";
  const voivodeshipId =
    typeof body === "object" &&
    body !== null &&
    "voivodeshipId" in body &&
    typeof (body as { voivodeshipId: unknown }).voivodeshipId === "string"
      ? (body as { voivodeshipId: string }).voivodeshipId
      : "dolnoslaskie";

  const result = await defaultMockAiProvider.search(prompt, voivodeshipId);
  return NextResponse.json(result);
}
