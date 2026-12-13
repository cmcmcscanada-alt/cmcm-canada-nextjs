/**
 * Dates and times in the CHURCH's time zone (CHURCH_TIMEZONE, Toronto by default).
 * "Today" for the devotion, and the times typed into the program form, all mean church time,
 * no matter where the server runs. Daylight saving time is handled.
 */
import { env } from "@/lib/env";

const pad = (n: number) => String(n).padStart(2, "0");

// One formatter per time zone, created once and reused (making one is slow).
const formatters = new Map<string, Intl.DateTimeFormat>();

// The year, month, day, hour, minute and second of a moment, as seen in a time zone
// (the church's by default).
function partsOf(ms: number, tz: string = env.timezone) {
  let fmt = formatters.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    formatters.set(tz, fmt);
  }
  const parts = fmt.formatToParts(new Date(ms));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { y: get("year"), m: get("month"), d: get("day"), h: get("hour"), min: get("minute"), s: get("second") };
}

// Today's date in the church's time zone: "2026-11-03".
export function churchToday(now: number = Date.now(), timeZone: string = env.timezone): string {
  const p = partsOf(now, timeZone);
  return `${p.y}-${pad(p.m)}-${pad(p.d)}`;
}

// A "yyyy-mm-dd" date moved by some days: shiftYmd("2026-11-01", -1) is "2026-10-31".
export function shiftYmd(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

// Turns what was typed in a <input type="datetime-local"> ("2026-11-08T19:00") into the exact
// moment (a Date), reading it in a time zone: the church's, or another one such as "Africa/Lagos".
// Daylight saving time is handled for the very date given.
export function localToUtc(local: string, tz: string = env.timezone): Date {
  const [datePart, timePart] = local.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  const [h, min] = timePart.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, h, min);
  const offset = (ms: number) => {
    const p = partsOf(ms, tz);
    return Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s) - ms;
  };
  let utc = guess - offset(guess);
  utc = guess - offset(utc); // a second pass settles dates next to a clock change
  return new Date(utc);
}

// The opposite: a Date shown as "2026-11-08T19:00" in a time zone, for filling the form.
export function utcToLocal(date: Date, tz: string = env.timezone): string {
  const p = partsOf(date.getTime(), tz);
  return `${p.y}-${pad(p.m)}-${pad(p.d)}T${pad(p.h)}:${pad(p.min)}`;
}

// The same two, for the church's own time zone.
export const churchLocalToUtc = (local: string) => localToUtc(local);
export const utcToChurchLocal = (date: Date) => utcToLocal(date);

// A friendly date and time for the admin lists: "Sun, Nov 8, 2026, 9:00 AM".
export function formatDateTimeInZone(date: Date, timeZone: string = env.timezone): string {
  return new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(date);
}

export const formatChurchDateTime = (date: Date) => formatDateTimeInZone(date);

// A friendly date from "2026-11-01": "Sunday, November 1, 2026".
export function formatYmd(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(new Date(Date.UTC(y, m - 1, d)));
}
