/**
 * Every program the church has, as plain dated programs (one-time programs, and the repeating
 * programs worked out date by date). This one function feeds both the mobile app (GET /api/programs)
 * and the website's Events page, so they always show the same thing.
 *   - one-time programs from three days ago onward (so one that just ended is still known), and
 *   - the repeating programs (weekly and monthly services) worked out for the next 45 days.
 * Callers hide the programs that are over.
 */
import { connectDb } from "@/lib/db";
import { Program } from "@/lib/models/Program";
import { applyProgramRetention } from "@/lib/programRetention";
import { expandRecurring } from "@/lib/recurrence";
import { resolveProgramResources } from "@/lib/reusableResources";
import { toProgramDto } from "@/lib/serializers";
import { churchToday, shiftYmd } from "@/lib/time";

// What a program looks like once it has been worked out. `upcoming` is true for one-time programs;
// `cadence` is set for the dates of a repeating program.
export type FeedProgram = ReturnType<typeof toProgramDto> & {
  cadence?: "daily" | "weekly" | "monthly";
  recurrenceLabel?: string;
  scheduleStartsAt?: string;
  scheduleEndsAt?: string;
};

export async function loadPrograms(): Promise<FeedProgram[]> {
  await connectDb();
  await applyProgramRetention();
  const today = churchToday();
  const now = Date.now();
  const since = new Date(now - 3 * 24 * 3600 * 1000);
  // Keep a program through its end plus two hours and another two days. For long
  // programs, its start may be much older than the retention window.
  const endSince = new Date(now - 50 * 3600 * 1000);
  const [oneTime, series] = await Promise.all([
    Program.find({ recurring: { $ne: true }, $or: [{ startsAt: { $gte: since } }, { endsAt: { $gte: endSince } }] }).sort({ startsAt: 1 }).limit(100).lean(),
    Program.find({ recurring: true }).lean(),
  ]);
  const [resolvedOneTime, resolvedSeries] = await Promise.all([
    resolveProgramResources(oneTime),
    resolveProgramResources(series),
  ]);
  // Regular services include yesterday in case they run past midnight. Bounded
  // programs include recent occurrences so the app can keep them in Concluded briefly.
  const repeating = resolvedSeries.flatMap((s) => {
    const horizon = shiftYmd(today, 45);
    const recentWindow = shiftYmd(today, s.seriesEnd ? -34 : -1);
    const from = s.seriesEnd && s.seriesStart && s.seriesStart > recentWindow ? s.seriesStart : recentWindow;
    const to = s.seriesEnd && s.seriesEnd < horizon ? s.seriesEnd : horizon;
    return expandRecurring(s, from, to);
  });
  return [...resolvedOneTime.map(toProgramDto), ...repeating].sort((a, b) => a.startsAt.localeCompare(b.startsAt)) as FeedProgram[];
}
