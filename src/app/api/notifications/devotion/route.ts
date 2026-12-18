import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { connectDb } from "@/lib/db";
import { DevotionNotificationSubscription } from "@/lib/models/DevotionNotificationSubscription";
import { churchToday } from "@/lib/time";
import { sendLateDevotionNotifications } from "@/lib/devotion-notifications";

export const dynamic = "force-dynamic";

const tokenSchema = z.string().trim().regex(/^(Expo|Exponent)PushToken\[[^\]]+\]$/, "Invalid push token.");
const timeSchema = z.string().regex(/^\d{2}:\d{2}$/).refine((value) => {
  const [hour, minute] = value.split(":").map(Number);
  return hour <= 23 && minute <= 59;
}, "Choose a valid reminder time.");

function tooManyRequests(request: Request) {
  return !rateLimit(`devotion-notification:${clientIp(request.headers)}`, 30, 60_000);
}

export async function POST(request: Request) {
  if (tooManyRequests(request)) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  const parsed = z.object({
    token: tokenSchema,
    time: timeSchema,
    timeZone: z.string().min(1).max(100).refine((value) => {
      try { new Intl.DateTimeFormat("en-US", { timeZone: value }); return true; } catch { return false; }
    }, "Choose a valid time zone."),
  }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid reminder settings." }, { status: 400 });

  await connectDb();
  await DevotionNotificationSubscription.updateOne(
    { token: parsed.data.token },
    { $set: { time: parsed.data.time, timeZone: parsed.data.timeZone } },
    { upsert: true, runValidators: true },
  );

  // If today's devotion was posted after this person's reminder time, the original
  // save ran before their device registered. Check again after registration so they
  // can receive the late alert without waiting for another devotion edit.
  try {
    await sendLateDevotionNotifications(churchToday());
  } catch (error) {
    console.error("Could not send a late devotion notification after device registration:", error);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (tooManyRequests(request)) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  const parsed = z.object({ token: tokenSchema }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid device token." }, { status: 400 });

  await connectDb();
  await DevotionNotificationSubscription.deleteOne({ token: parsed.data.token });
  return NextResponse.json({ ok: true });
}
