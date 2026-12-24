/**
 * Starting values for the program form. This is NOT inside ProgramForm.tsx on purpose: that file runs
 * in the browser, and the pages (which run on the server) can't call functions from it.
 */
import type { ProgramFormValues } from "./ProgramForm";

// Blank values for a new program, with `today` ("2026-11-03") as the date.
export function blankProgram(today: string): ProgramFormValues {
  return { title: "", theme: "", description: "", imageUrl: "", imagePublicId: "", repeat: "none", start: `${today}T19:00`, end: "", weekdays: [], day: "1", skipWeekdays: [], ordinal: "1", weekday: "5", time: "19:00", endTime: "", dayTimes: {}, seriesStart: today, seriesEnd: "", skipDates: [], skipMonths: [], timeZone: "", format: "in-person", location: "", address: "", locationResource: "", platforms: [], links: {}, linksResource: "" };
}
