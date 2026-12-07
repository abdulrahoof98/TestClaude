import { NextResponse } from "next/server";
import { addEntry, listEntries } from "@/lib/db";
import { getFoodById } from "@/lib/foods";
import { isValidDate } from "@/lib/dates";
import { isValidServings, sumTotals } from "@/lib/nutrition";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/log?date=YYYY-MM-DD -> { date, entries, totals } */
export async function GET(req: Request) {
  const date = new URL(req.url).searchParams.get("date");
  if (!isValidDate(date)) {
    return NextResponse.json({ error: "Query param 'date' must be YYYY-MM-DD." }, { status: 400 });
  }
  const entries = await listEntries(date);
  return NextResponse.json({ date, entries, totals: sumTotals(entries) });
}

/** POST /api/log  body: { foodId, servings, date } -> created entry */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body must be JSON." }, { status: 400 });
  }
  const { foodId, servings, date } = (body ?? {}) as Record<string, unknown>;

  const food = typeof foodId === "string" ? getFoodById(foodId) : undefined;
  if (!food) return NextResponse.json({ error: "Unknown foodId." }, { status: 400 });
  if (!isValidServings(servings)) {
    return NextResponse.json({ error: "servings must be a number between 0 and 50." }, { status: 400 });
  }
  if (!isValidDate(date)) {
    return NextResponse.json({ error: "date must be YYYY-MM-DD." }, { status: 400 });
  }

  const entry = await addEntry(food, servings, date);
  return NextResponse.json(entry, { status: 201 });
}
