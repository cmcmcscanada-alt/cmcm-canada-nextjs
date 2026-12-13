/**
 * POST /api/prayer-requests: a prayer request from the app's form.
 * Body: { name?, contact?, request, website?, elapsedMs? }. Only `request` is required (anonymous is fine).
 * Limited to 5 requests per phone per 10 minutes to stop spam.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { PrayerRequest } from "@/lib/models/PrayerRequest";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().max(100).optional(),
  contact: z.string().trim().max(200).optional(),
  request: z.string().trim().min(5, "Please write a little more in your prayer request.").max(2000),
  website: z.string().optional(),
  elapsedMs: z.number().optional(),
});

export async function POST(request: Request) {
  if (!rateLimit(`prayer:${clientIp(request.headers)}`, 5, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
  if (parsed.data.website || (typeof parsed.data.elapsedMs === "number" && parsed.data.elapsedMs < 1500)) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  try {
    await connectDb();
    await PrayerRequest.create({ name: parsed.data.name || undefined, contact: parsed.data.contact || undefined, request: parsed.data.request });
  } catch {
    return NextResponse.json({ error: "We couldn't send your prayer request right now. Please try again later." }, { status: 503 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
