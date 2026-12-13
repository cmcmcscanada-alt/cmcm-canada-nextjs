/**
 * GET /api/devotions?date=2026-11-01: the devotion for one day (the app's "Previous day").
 * Devotions dated in the future are never returned, even if the admin has prepared them.
 * Without a date it behaves like /api/devotions/today.
 */
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { Devotion } from "@/lib/models/Devotion";
import { toDevotionDto } from "@/lib/serializers";
import { churchToday } from "@/lib/time";

export const dynamic = "force-dynamic";
// Phones and the hosting CDN may reuse an answer for a minute.
const CACHE = { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" };

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date");
  const today = churchToday();
  if (!date) return NextResponse.redirect(new URL("/api/devotions/today", request.url));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > today) return NextResponse.json({ error: "No devotion for that date" }, { status: 404 });

  await connectDb();
  const doc = await Devotion.findOne({ date }).lean();
  if (!doc) return NextResponse.json({ error: "No devotion for that date" }, { status: 404 });
  return NextResponse.json(toDevotionDto(doc), { headers: CACHE });
}
