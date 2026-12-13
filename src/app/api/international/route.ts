/**
 * GET /api/international: every international program the app should know about:
 *   - one-time programs from three days ago onward (so one that just ended is still known), and
 *   - the repeating programs (weekly and monthly services) worked out for the next 45 days.
 * The app hides programs that are over.
 */
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { InternationalProgram } from "@/lib/models/Program";
import { expandRecurring } from "@/lib/recurrence";
import { toProgramDto } from "@/lib/serializers";
import { resolveProgramResources } from "@/lib/reusableResources";
import { churchToday, shiftYmd } from "@/lib/time";
import { applyProgramRetention } from "@/lib/programRetention";
import { INTERNATIONAL_TIME_ZONE } from "@/lib/timezones";

export const dynamic = "force-dynamic";

export async function GET() {
  await connectDb();
  await applyProgramRetention(new Date(), InternationalProgram, INTERNATIONAL_TIME_ZONE);
  const today = churchToday(Date.now(), INTERNATIONAL_TIME_ZONE);
  const now = Date.now();
  const since = new Date(now - 3 * 24 * 3600 * 1000);
  // Keep a program through its end plus two hours and another two days. For long
  // programs, its start may be much older than the retention window.
  const endSince = new Date(now - 50 * 3600 * 1000);
  const [oneTime, series] = await Promise.all([
    InternationalProgram.find({ recurring: { $ne: true }, $or: [{ startsAt: { $gte: since } }, { endsAt: { $gte: endSince } }] }).sort({ startsAt: 1 }).limit(100).lean(),
    InternationalProgram.find({ recurring: true }).lean(),
  ]);
  const [resolvedOneTime, resolvedSeries] = await Promise.all([
    resolveProgramResources(oneTime),
    resolveProgramResources(series),
  ]);
  // Regular services include yesterday in case they run past midnight. Bounded
  // programs include recent occurrences so the app can keep them in Concluded briefly.
  const repeating = resolvedSeries.map((s) => ({ ...s, timeZone: s.timeZone || INTERNATIONAL_TIME_ZONE })).flatMap((s) => {
    const horizon = shiftYmd(today, 45);
    const recentWindow = shiftYmd(today, s.seriesEnd ? -34 : -1);
    const from = s.seriesEnd && s.seriesStart && s.seriesStart > recentWindow ? s.seriesStart : recentWindow;
    const to = s.seriesEnd && s.seriesEnd < horizon ? s.seriesEnd : horizon;
    return expandRecurring(s, from, to);
  });
  const programs = [...resolvedOneTime.map(toProgramDto), ...repeating].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return NextResponse.json(programs, { headers: { "Cache-Control": "no-store" } });
}
