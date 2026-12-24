/**
 * Repeating programs. A repeating program is stored once with a rule ("every Sunday at 9:00",
 * "the last Friday of the month"...). These functions work out which dates it falls on and turn
 * each one into a normal dated program for the app. Dates are church dates ("2026-11-08").
 */
import type { ProgramDoc } from "@/lib/models/Program";
import { toProgramDto } from "@/lib/serializers";
import { localToUtc } from "@/lib/time";

export type Recurrence =
  | { kind: "daily" }
  | { kind: "weekly"; weekdays: number[] } // 0 = Sunday ... 6 = Saturday
  | { kind: "monthly-day"; day: number; skipWeekdays: number[] } // the same date every month
  | { kind: "monthly-weekday"; ordinal: number; weekday: number }; // ordinal: 1-4, or -1 for the last

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ORDINALS: Record<number, string> = { 1: "first", 2: "second", 3: "third", 4: "fourth", [-1]: "last" };

// The rule as stored in the database, with any missing parts filled in.
export function toRecurrence(doc: NonNullable<ProgramDoc["recurrence"]>): Recurrence {
  if (doc.kind === "daily") return { kind: "daily" };
  if (doc.kind === "weekly") return { kind: "weekly", weekdays: doc.weekdays ?? [] };
  if (doc.kind === "monthly-day") return { kind: "monthly-day", day: doc.day ?? 1, skipWeekdays: doc.skipWeekdays ?? [] };
  return { kind: "monthly-weekday", ordinal: doc.ordinal ?? 1, weekday: doc.weekday ?? 0 };
}

// Does the rule fall on this date?
export function happensOn(rule: Recurrence, ymd: string): boolean {
  if (rule.kind === "daily") return true;
  const [y, m, d] = ymd.split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  if (rule.kind === "weekly") return rule.weekdays.includes(weekday);
  if (rule.kind === "monthly-day") return d === rule.day && !rule.skipWeekdays.includes(weekday);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  if (weekday !== rule.weekday) return false;
  // "Last" = the same weekday a week later would already be next month.
  return rule.ordinal === -1 ? d + 7 > daysInMonth : Math.ceil(d / 7) === rule.ordinal;
}

// "9:00 AM" from "09:00".
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

// A plain-English summary for the admin list: "Every Sunday, Tuesday · 9:00 AM".
export function describeRecurrence(rule: Recurrence, time: string): string {
  let text: string;
  if (rule.kind === "daily") text = "Every day";
  else if (rule.kind === "weekly") text = `Every ${rule.weekdays.map((d) => WEEKDAYS[d]).join(", ")}`;
  else if (rule.kind === "monthly-day") text = `Day ${rule.day} of every month${rule.skipWeekdays.length ? ` (not when it is a ${rule.skipWeekdays.map((d) => WEEKDAYS[d]).join(" or ")})` : ""}`;
  else text = `The ${ORDINALS[rule.ordinal]} ${WEEKDAYS[rule.weekday]} of every month`;
  return `${text} · ${formatTime(time)}`;
}

// The dated programs of a repeating program, from one date to another (both included). Dates are
// dates in the program's own time zone, `skipDates` and `skipMonths` are left out.
export function expandRecurring(doc: ProgramDoc, fromYmd: string, toYmd: string) {
  if (!doc.recurrence || !doc.time) return [];
  const rule = toRecurrence(doc.recurrence);
  const out = [];
  // Walk through the dates one by one (done in UTC so clock changes can't skip or repeat a day).
  const [y, m, d] = fromYmd.split("-").map(Number);
  for (let t = Date.UTC(y, m - 1, d); ; t += 86_400_000) {
    const day = new Date(t);
    const ymd = `${day.getUTCFullYear()}-${String(day.getUTCMonth() + 1).padStart(2, "0")}-${String(day.getUTCDate()).padStart(2, "0")}`;
    if (ymd > toYmd) break;
    if ((doc.seriesStart && ymd < doc.seriesStart) || (doc.seriesEnd && ymd > doc.seriesEnd)) continue;
    if (!happensOn(rule, ymd)) continue;
    if (doc.skipDates?.includes(ymd)) continue; // cancelled for that date
    if (doc.skipMonths?.includes(Number(ymd.slice(5, 7)))) continue; // a month it takes a break, every year
    // The date and time are in the program's own time zone (the church's unless another is set).
    const weekday = day.getUTCDay();
    const daySchedule = doc.dayTimes?.[String(weekday)];
    const startTime = daySchedule?.time ?? doc.time;
    const duration = daySchedule?.durationMinutes ?? doc.durationMinutes ?? 120;
    const start = localToUtc(`${ymd}T${startTime}`, doc.timeZone || undefined);
    const lastDate = doc.seriesEnd ? new Date(`${doc.seriesEnd}T12:00:00Z`) : undefined;
    const lastSchedule = lastDate ? doc.dayTimes?.[String(lastDate.getUTCDay())] : undefined;
    const lastStartTime = lastSchedule?.time ?? doc.time;
    const lastDuration = lastSchedule?.durationMinutes ?? doc.durationMinutes ?? 120;
    out.push({
      ...toProgramDto(doc),
      id: `${doc._id.toString()}-${ymd}`,
      upcoming: undefined,
      cadence: rule.kind === "daily" ? "daily" : rule.kind === "weekly" ? "weekly" : "monthly",
      recurrenceLabel: describeRecurrence(rule, doc.time),
      startsAt: start.toISOString(),
      endsAt: new Date(start.getTime() + duration * 60_000).toISOString(),
      ...(doc.seriesEnd ? {
        scheduleStartsAt: localToUtc(`${doc.seriesStart || ymd}T00:00`, doc.timeZone || undefined).toISOString(),
        scheduleEndsAt: new Date(localToUtc(`${doc.seriesEnd}T${lastStartTime}`, doc.timeZone || undefined).getTime() + lastDuration * 60_000).toISOString(),
      } : {}),
    });
  }
  return out;
}
