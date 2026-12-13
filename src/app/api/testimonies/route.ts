/** POST /api/testimonies: receive a testimony for review by authorized CMCM personnel. */
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { Testimony } from "@/lib/models/Testimony";

export const dynamic = "force-dynamic";

const optionalEmail = z.preprocess(
  (value) => typeof value === "string" && !value.trim() ? undefined : value,
  z.string().trim().email("Please enter a valid email address.").max(200).optional(),
);

const schema = z.object({
  name: z.string().trim().max(100).optional(),
  email: optionalEmail,
  testimony: z.string().trim().min(20, "Please write at least 20 characters.").max(3000),
  permission: z.boolean().optional().default(false),
  website: z.string().optional(),
  elapsedMs: z.number().optional(),
});

export async function POST(request: Request) {
  if (!rateLimit(`testimony:${clientIp(request.headers)}`, 3, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form." }, { status: 400 });
  if (parsed.data.website || (typeof parsed.data.elapsedMs === "number" && parsed.data.elapsedMs < 1500)) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  try {
    await connectDb();
    await Testimony.create({
      name: parsed.data.name || undefined,
      email: parsed.data.email || undefined,
      testimony: parsed.data.testimony,
      permissionToShare: parsed.data.permission,
    });
  } catch {
    return NextResponse.json({ error: "We couldn't receive your testimony right now. Please try again later." }, { status: 503 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
