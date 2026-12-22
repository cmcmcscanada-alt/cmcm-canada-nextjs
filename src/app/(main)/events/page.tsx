/**
 * The website's Events page (/events). It reads the programs straight from the same database the admin
 * panel writes to, so whatever is added, changed or removed in the admin shows up here.
 * The programs are grouped in three:
 *   Weekly services    programs that repeat every week (or every day)
 *   Monthly programs   programs that repeat every month
 *   Upcoming programs  one-time programs
 * Each card shows the flyer, the title and the date or time. Clicking a card opens a popup with everything
 * else (see EventsBoard.tsx). A repeating program appears once, with its next date.
 * The page is built fresh on every visit, so it is always up to date.
 */
import type { Metadata } from "next";
import { loadPrograms, type FeedProgram } from "@/lib/programFeed";
import { calendarUrl, FORMAT_LABEL, fmt, mapsUrl, PLATFORM_LABEL, programState, seriesId, serviceSchedule, whenLine } from "@/lib/publicEvents";
import { EventsBoard } from "./EventsBoard";
import type { CardGroup, CardItem } from "./types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Events | CMCM Canada",
  description: "Weekly services, monthly programs and upcoming events at Christ Miracle Church Mission Canada. Join us in person or online.",
};

type Kind = "service" | "event";

function monthlyPlaceholder(p: FeedProgram): NonNullable<CardItem["placeholder"]> {
  const rule = (p.recurrenceLabel ?? "").split(" · ")[0];
  const weekdayRule = /^The (first|second|third|fourth|last) (.+) of every month$/i.exec(rule);
  if (weekdayRule) return { top: `Every ${weekdayRule[1]}`, main: weekdayRule[2], word: true };

  const dateRule = /^Day (\d+) of every month/i.exec(rule);
  if (dateRule) {
    const day = Number(dateRule[1]);
    if (day === 1) return { top: "Every", main: "First Day", word: true };
    const lastTwo = day % 100;
    const suffix = lastTwo >= 11 && lastTwo <= 13 ? "th" : day % 10 === 1 ? "st" : day % 10 === 2 ? "nd" : day % 10 === 3 ? "rd" : "th";
    return { top: "Every", main: `${day}${suffix} Day`, word: true };
  }

  return { top: "Every month", main: "Program", word: true };
}

// Works out everything the card and its popup will show.
function toCard(p: FeedProgram, kind: Kind, now: number): CardItem {
  const state = programState(p, now);
  const platforms = p.platforms ?? [];
  const placeholder = kind === "event"
    ? { top: fmt(p.startsAt, { month: "short" }), main: fmt(p.startsAt, { day: "numeric" }) }
    : p.cadence === "monthly"
      ? monthlyPlaceholder(p)
    : {
        top: p.cadence === "daily" ? "Every day" : "Every week",
        main: p.cadence === "daily" ? "Service" : fmt(p.startsAt, { weekday: "long" }),
        word: true,
      };
  return {
    id: p.id,
    title: p.title,
    imageUrl: p.imageUrl,
    placeholder: p.imageUrl ? undefined : placeholder,
    timeLine: kind === "event" ? whenLine(p) : serviceSchedule(p),
    nextLine: kind === "service" ? `Next: ${fmt(p.startsAt, { weekday: "long", month: "long", day: "numeric" })}` : undefined,
    formatLabel: FORMAT_LABEL[p.format],
    state: state === "live" || state === "soon" ? state : "later",
    theme: p.theme,
    description: p.description,
    place: p.format !== "online" && (p.location || p.address) ? { name: p.location, address: p.address, mapUrl: mapsUrl(p) } : undefined,
    online: p.format !== "in-person" && platforms.length > 0 ? { live: state === "live", platforms: platforms.map((key) => ({ key, name: PLATFORM_LABEL[key] ?? key, url: p.links?.[key] })) } : undefined,
    calendarUrl: calendarUrl(p),
  };
}

export default async function EventsPage() {
  // If the database can't be reached, say so politely instead of showing an error page.
  let programs: FeedProgram[] | null = null;
  try {
    programs = await loadPrograms();
  } catch {
    programs = null;
  }

  const now = Date.now();
  const open = (programs ?? []).filter((p) => programState(p, now) !== "ended");
  const upcoming = open.filter((p) => !p.cadence).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  // A repeating program appears once, with its next date.
  const nextOfSeries = new Map<string, FeedProgram>();
  for (const p of open) if (p.cadence && !nextOfSeries.has(seriesId(p))) nextOfSeries.set(seriesId(p), p);
  const series = [...nextOfSeries.values()].sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  const groups: CardGroup[] = [
    { title: "Weekly services", items: series.filter((p) => p.cadence !== "monthly").map((p) => toCard(p, "service", now)) },
    { title: "Monthly programs", items: series.filter((p) => p.cadence === "monthly").map((p) => toCard(p, "service", now)) },
    { title: "Upcoming programs", items: upcoming.map((p) => toCard(p, "event", now)) },
  ].filter((g) => g.items.length > 0);

  return (
    <>
      <section className="page-hero">
        <h1>Programs & Events</h1>
        <p>Worship with us.</p>
      </section>

      <div className="events-page">
        {programs === null ? (
          <p className="events-empty">We can't load the events right now. Please try again in a moment.</p>
        ) : groups.length === 0 ? (
          <p className="events-empty">There are no programs to show right now. Please check back soon.</p>
        ) : (
          <>
            <EventsBoard groups={groups} />
            <p className="events-note">Times are shown in Toronto time. Click a program to see all the details.</p>
          </>
        )}
      </div>
    </>
  );
}
