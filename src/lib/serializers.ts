/**
 * Converts database records into the exact JSON shapes the mobile app expects
 * (see src/shared/types.ts in the app: Devotion and ProgramItem).
 */
import type { DevotionDoc } from "@/lib/models/Devotion";
import type { ProgramDoc } from "@/lib/models/Program";

export function toDevotionDto(d: DevotionDoc) {
  return { date: d.date, theme: d.theme, basicText: d.basicText, keyVerse: { text: d.keyVerse.text, reference: d.keyVerse.reference }, body: d.body, prayers: d.prayers };
}

// Empty fields are left out, so the app sees "missing" rather than "".
export function toProgramDto(e: ProgramDoc) {
  const links = Object.fromEntries(Object.entries(e.links ?? {}).filter(([, url]) => !!url));
  return {
    id: e._id.toString(),
    title: e.title,
    theme: e.theme || undefined,
    description: e.description || undefined,
    imageUrl: e.imageUrl || undefined,
    startsAt: e.startsAt.toISOString(),
    endsAt: e.endsAt ? e.endsAt.toISOString() : undefined,
    format: e.format,
    upcoming: e.upcoming || e.pinned || !e.recurring ? true : undefined,
    location: e.location || undefined,
    address: e.address || undefined,
    platforms: e.format === "in-person" ? undefined : e.platforms,
    links: Object.keys(links).length > 0 ? links : undefined,
  };
}
