/**
 * GET /api/devotions/today: today's devotion (church time).
 * If today's hasn't been posted yet, the most recent earlier one is returned instead, so the
 * app shows something (with its own, earlier date) rather than an error.
 */
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { Devotion } from "@/lib/models/Devotion";
import { toDevotionDto } from "@/lib/serializers";
import { churchToday } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET() {
  await connectDb();
  const doc = await Devotion.findOne({ date: { $lte: churchToday() } }).sort({ date: -1 }).lean();
  if (!doc) return NextResponse.json({ error: "No devotion posted yet" }, { status: 404 });
  return NextResponse.json(toDevotionDto(doc), { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
