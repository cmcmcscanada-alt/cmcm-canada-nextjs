/**
 * Small helpers for the website's Events page: wording, times (shown in the church's time zone)
 * and links. Kept apart from the page so they are easy to test and reuse.
 */
import { env } from "@/lib/env";
import type { FeedProgram } from "@/lib/programFeed";
import { DEFAULT_PROGRAM_DURATION_MS, PROGRAM_CLOSE_DELAY_MS } from "@/lib/programClosing";

const MINUTE = 60_000;
const DEFAULT_LENGTH = DEFAULT_PROGRAM_DURATION_MS;

export const FORMAT_LABEL = { "in-person": "In person", online: "Online", hybrid: "Hybrid" } as const;
export const PLATFORM_LABEL: Record<string, string> = { youtube: "YouTube", facebook: "Facebook", instagram: "Instagram", zoom: "Zoom" };

// Formats an ISO time in the church's time zone, for example fmt(iso, { weekday: "long" }) -> "Sunday".
export function fmt(iso: string | Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-US", { timeZone: env.timezone, ...options }).format(typeof iso === "string" ? new Date(iso) : iso);
}

export const startMs = (p: FeedProgram) => Date.parse(p.startsAt);
export const endMs = (p: FeedProgram) => (p.endsAt ? Date.parse(p.endsAt) : startMs(p) + DEFAULT_LENGTH);

// "live" from the start until 10 minutes after the end, "soon" in the 30 minutes before the start,
// "ended" after that, otherwise "later".
export type ProgramState = "live" | "soon" | "later" | "ended";
export function programState(p: FeedProgram, now: number): ProgramState {
  if (now >= endMs(p) + PROGRAM_CLOSE_DELAY_MS) return "ended";
  if (now >= startMs(p)) return "live";
  if (now >= startMs(p) - 30 * MINUTE) return "soon";
  return "later";
}

// "Sunday, November 15 · 9:00 AM – 11:30 AM EST". If it ends on another day, the end gets its date.
export function whenLine(p: FeedProgram): string {
  const date = fmt(p.startsAt, { weekday: "long", month: "long", day: "numeric" });
  const time = fmt(p.startsAt, { hour: "numeric", minute: "2-digit" });
  if (!p.endsAt) return `${date} · ${time} ${fmt(p.startsAt, { timeZoneName: "short" }).split(", ").pop()}`;
  const sameDay = fmt(p.startsAt, { year: "numeric", month: "numeric", day: "numeric" }) === fmt(p.endsAt, { year: "numeric", month: "numeric", day: "numeric" });
  const endTime = fmt(p.endsAt, sameDay ? { hour: "numeric", minute: "2-digit", timeZoneName: "short" } : { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
  return `${date} · ${time} – ${endTime}`;
}

// Opens the place in Google Maps.
export const mapsUrl = (p: FeedProgram) => (p.address || p.location ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.address ?? p.location ?? "")}` : undefined);

// A link that adds the program to the visitor's Google Calendar.
export function calendarUrl(p: FeedProgram): string {
  const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: p.title,
    dates: `${stamp(startMs(p))}/${stamp(endMs(p))}`,
    details: [p.theme, p.description].filter(Boolean).join("\n\n"),
    location: [p.location, p.address].filter(Boolean).join(", "),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

// The text for a repeating service: "Every Sunday · 9:00 AM EST" (the rule from the admin, and the
// time of its next date in the church's time zone).
export function serviceSchedule(next: FeedProgram): string {
  const rule = next.cadence === "daily" ? "Every day" : (next.recurrenceLabel ?? "").split(" · ")[0] || "Repeats";
  const time = fmt(next.startsAt, { hour: "numeric", minute: "2-digit", timeZoneName: "short" });
  return `${rule} · ${time}`;
}

// All the dates of one repeating program share the first 24 characters of their id (the program's id).
export const seriesId = (p: FeedProgram) => p.id.slice(0, 24);
