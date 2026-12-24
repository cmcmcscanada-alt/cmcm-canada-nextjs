"use server";
/** Saving and deleting programs (one-time and repeating). Times typed in the form are church time. */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { FORMATS, InternationalProgram, PLATFORMS, Program } from "@/lib/models/Program";
import { ReusableResource } from "@/lib/models/ReusableResource";
import { TIME_ZONE_VALUES } from "@/lib/timezones";
import { localToUtc } from "@/lib/time";

export type ProgramFormState = { error?: string } | undefined;

const local = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Choose a date and time.");
const clock = z.string().regex(/^\d{2}:\d{2}$/, "Choose a time.");
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.");
// A link must be a normal web address (http or https), or empty.
const link = z.string().trim().refine((u) => u === "" || /^https?:\/\/\S+$/i.test(u), "Links must start with http:// or https://");

const schema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(120),
  theme: z.string().trim().max(200),
  description: z.string().trim().max(2000),
  imageUrl: z.string().trim().max(1000).refine((url) => url === "" || /^https:\/\/\S+$/i.test(url), "Image URLs must use https://."),
  imagePublicId: z.string().trim().max(255),
  repeat: z.enum(["none", "daily", "weekly", "monthly-day", "monthly-weekday"]),
  timeZone: z.string().refine((z) => TIME_ZONE_VALUES.includes(z), "Choose a time zone from the list."),
  format: z.enum(FORMATS),
  location: z.string().trim().max(200),
  address: z.string().trim().max(300),
  locationResource: z.string().refine((value) => !value || mongoose.isValidObjectId(value), "Choose a valid saved location."),
  platforms: z.array(z.enum(PLATFORMS)),
  links: z.object({ youtube: link, facebook: link, instagram: link, tiktok: link, zoom: link }),
  linksResource: z.string().refine((value) => !value || mongoose.isValidObjectId(value), "Choose a valid saved link set."),
});

const minutesOf = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3));
const durationOf = (start: string, end?: string) => {
  if (!end) return 120;
  const duration = minutesOf(end) - minutesOf(start);
  return duration <= 0 ? duration + 24 * 60 : duration;
};
const ids = (formData: FormData, prefix: string) => [0, 1, 2, 3, 4, 5, 6].filter((i) => formData.get(`${prefix}_${i}`) === "on");

// Creates a program (id = "new") or updates one. Bound to an id in the page: saveProgram.bind(null, id).
async function saveProgramFor(dataset: "programs" | "international", id: string, _prev: ProgramFormState, formData: FormData): Promise<ProgramFormState> {
  await requireAdmin();
  const text = (name: string) => String(formData.get(name) ?? "");
  const parsed = schema.safeParse({
    title: text("title"),
    theme: text("theme"),
    description: text("description"),
    imageUrl: text("imageUrl"),
    imagePublicId: text("imagePublicId"),
    repeat: text("repeat") || "none",
    timeZone: text("timeZone"),
    format: text("format"),
    location: text("location"),
    address: text("address"),
    locationResource: text("locationResource"),
    platforms: PLATFORMS.filter((p) => formData.get(`platform_${p}`) === "on"),
    links: { youtube: text("link_youtube"), facebook: text("link_facebook"), instagram: text("link_instagram"), tiktok: text("link_tiktok"), zoom: text("link_zoom") },
    linksResource: text("linksResource"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const v = parsed.data;

  await connectDb();
  const ProgramModel = dataset === "international" ? InternationalProgram : Program;
  const basePath = dataset === "international" ? "/admin/international" : "/admin/programs";
  const apiPath = dataset === "international" ? "/api/international" : "/api/programs";
  const inPerson = v.format !== "online";
  const online = v.format !== "in-person";
  if (inPerson && v.locationResource) {
    const resource = await ReusableResource.findOne({ _id: v.locationResource, kind: "location" }).lean();
    if (!resource) return { error: "That saved location no longer exists. Choose another one or enter the details manually." };
  }
  if (online && v.linksResource) {
    const resource = await ReusableResource.findOne({ _id: v.linksResource, kind: "links" }).lean();
    if (!resource) return { error: "That saved link set no longer exists. Choose another one or enter the links manually." };
  }

  // The time zone the typed times are in: the church's unless another was chosen.
  const tz = v.timeZone || (dataset === "international" ? "America/Toronto" : undefined);

  // ----- when: a single date and time, or a rule that repeats -----
  let when: Record<string, unknown>;
  if (v.repeat === "none") {
    const start = local.safeParse(text("start"));
    if (!start.success) return { error: start.error.issues[0].message };
    const end = text("end") ? local.safeParse(text("end")) : null;
    if (end && !end.success) return { error: end.error.issues[0].message };
    const startsAt = localToUtc(start.data, tz);
    const endsAt = end?.success ? localToUtc(end.data, tz) : undefined;
    if (endsAt && endsAt <= startsAt) return { error: "The end time must be after the start time." };
    when = { recurring: false, startsAt, endsAt, upcoming: true };
  } else {
    const time = clock.safeParse(text("time"));
    if (!time.success) return { error: "Choose the time it starts." };
    const endTime = text("endTime") ? clock.safeParse(text("endTime")) : null;
    if (endTime && !endTime.success) return { error: "Choose a valid end time." };
    const seriesStart = date.safeParse(text("seriesStart"));
    if (!seriesStart.success) return { error: "Choose the first date." };
    const seriesEnd = text("seriesEnd") ? date.safeParse(text("seriesEnd")) : null;
    if (seriesEnd && !seriesEnd.success) return { error: "Choose a valid last date." };
    if (v.repeat === "daily" && !seriesEnd) return { error: "Choose the last date for a daily program." };
    if (seriesEnd?.success && seriesEnd.data < seriesStart.data) return { error: "The last date must be after the first date." };

    let recurrence: Record<string, unknown>;
    let dayTimes: Record<string, { time: string; durationMinutes: number }> | undefined;
    if (v.repeat === "daily") {
      recurrence = { kind: "daily" };
    } else if (v.repeat === "weekly") {
      const weekdays = ids(formData, "weekday");
      if (weekdays.length === 0) return { error: "Tick at least one day of the week." };
      recurrence = { kind: "weekly", weekdays };
    } else if (v.repeat === "monthly-day") {
      const day = Number(text("day"));
      if (!Number.isInteger(day) || day < 1 || day > 31) return { error: "Enter a day of the month from 1 to 31." };
      recurrence = { kind: "monthly-day", day, skipWeekdays: ids(formData, "skip") };
    } else {
      const ordinal = Number(text("ordinal"));
      const weekday = Number(text("weekday"));
      if (![1, 2, 3, 4, -1].includes(ordinal) || !(weekday >= 0 && weekday <= 6)) return { error: "Choose which weekday of the month." };
      recurrence = { kind: "monthly-weekday", ordinal, weekday };
    }

    if (v.repeat === "daily" || v.repeat === "weekly") {
      dayTimes = {};
      const weekdays = v.repeat === "daily" ? [0, 1, 2, 3, 4, 5, 6] : ids(formData, "weekday");
      const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const baseDurationMinutes = durationOf(time.data, endTime?.success ? endTime.data : undefined);
      for (const weekday of weekdays) {
        const dayTimeRaw = text(`weekdayTime_${weekday}`);
        const dayEndRaw = text(`weekdayEndTime_${weekday}`);
        if (!dayTimeRaw && !dayEndRaw) continue;
        const dayTimeResult: ReturnType<typeof clock.safeParse> = clock.safeParse(dayTimeRaw || time.data);
        const dayEndRawValue = dayEndRaw || (dayTimeRaw ? (endTime?.success ? endTime.data : "") : "");
        const dayEnd = dayEndRawValue ? clock.safeParse(dayEndRawValue) : null;
        if (!dayTimeResult.success || (dayEnd && !dayEnd.success)) return { error: `Choose valid times for ${dayNames[weekday]}.` };
        const dayDurationMinutes = durationOf(dayTimeResult.data, dayEnd?.success ? dayEnd.data : undefined);
        if (dayTimeResult.data !== time.data || dayDurationMinutes !== baseDurationMinutes) {
          dayTimes[String(weekday)] = { time: dayTimeResult.data, durationMinutes: dayDurationMinutes };
        }
      }
    }

    // Dates it does NOT happen on (holidays and so on): valid, without repeats, in date order.
    const skipDates = [...new Set(formData.getAll("skipDate").map(String).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort();

    // Months it takes a break in, every year (1 = January ... 12 = December).
    const skipMonths = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((m) => formData.get(`skipMonth_${m}`) === "on");

    // How long it lasts. An end time earlier than the start means it runs past midnight.
    const durationMinutes = durationOf(time.data, endTime?.success ? endTime.data : undefined);
    when = {
      recurring: true,
      recurrence,
      time: time.data,
      durationMinutes,
      dayTimes: dayTimes && Object.keys(dayTimes).length ? dayTimes : undefined,
      seriesStart: seriesStart.data,
      seriesEnd: seriesEnd?.success ? seriesEnd.data : undefined,
      skipDates,
      skipMonths,
      startsAt: localToUtc(`${seriesStart.data}T${time.data}`, tz), // only used for sorting in the admin
      endsAt: undefined,
      upcoming: false,
    };
  }

  // ----- where, and online -----
  const data: Record<string, unknown> = {
    title: v.title,
    theme: v.theme || undefined,
    timeZone: tz,
    description: v.description || undefined,
    imageUrl: v.imageUrl || undefined,
    imagePublicId: v.imagePublicId || undefined,
    format: v.format,
    location: inPerson ? v.location || undefined : undefined,
    address: inPerson ? v.address || undefined : undefined,
    locationResource: inPerson && v.locationResource ? new mongoose.Types.ObjectId(v.locationResource) : undefined,
    platforms: online ? v.platforms : [],
    // Keep only the filled-in links of the chosen platforms.
    links: online ? Object.fromEntries(v.platforms.filter((p) => v.links[p]).map((p) => [p, v.links[p]])) : {},
    linksResource: online && v.linksResource ? new mongoose.Types.ObjectId(v.linksResource) : undefined,
    ...when,
  };

  // Finite programs expire two days after their effective end. One-time programs
  // without an end time use the same two-hour duration as the app.
  const endOfProgram = v.repeat === "none"
    ? ((when.endsAt as Date | undefined) ?? new Date((when.startsAt as Date).getTime() + 120 * 60_000))
    : when.seriesEnd
      ? (() => {
          const lastDate = new Date(`${when.seriesEnd as string}T12:00:00Z`);
          const weekday = lastDate.getUTCDay();
          const dayTime = (when.dayTimes as Record<string, { time: string; durationMinutes: number }> | undefined)?.[String(weekday)];
          const startTime = dayTime?.time ?? when.time as string;
          const duration = dayTime?.durationMinutes ?? Number(when.durationMinutes ?? 120);
          return new Date(localToUtc(`${when.seriesEnd as string}T${startTime}`, tz).getTime() + duration * 60_000);
        })()
      : undefined;
  data.expiresAt = endOfProgram ? new Date(endOfProgram.getTime() + 2 * 24 * 60 * 60_000) : undefined;

  if (id === "new") {
    await ProgramModel.create(data);
  } else {
    if (!mongoose.isValidObjectId(id)) return { error: "That program no longer exists." };
    // Anything left empty is removed from the record with $unset, so clearing a box really
    // clears it (and switching between one-time and repeating leaves no old fields behind).
    const set: Record<string, unknown> = {};
    const unset: Record<string, 1> = {};
    for (const [key, value] of Object.entries(data)) {
      if (value === undefined) unset[key] = 1;
      else set[key] = value;
    }
    unset.pinned = 1; // remove the old flag when this program is next saved
    const oneTimeOnly = ["endsAt"], repeatingOnly = ["recurrence", "time", "durationMinutes", "dayTimes", "seriesStart", "seriesEnd", "skipDates", "skipMonths"];
    for (const key of data.recurring ? oneTimeOnly : repeatingOnly) if (!(key in set)) unset[key] = 1;
    await ProgramModel.findByIdAndUpdate(id, { $set: set, $unset: unset });
  }
  revalidatePath(basePath);
  revalidatePath(apiPath);
  redirect(basePath);
}

export async function saveProgram(id: string, previous: ProgramFormState, formData: FormData) {
  return saveProgramFor("programs", id, previous, formData);
}

export async function saveInternationalProgram(id: string, previous: ProgramFormState, formData: FormData) {
  return saveProgramFor("international", id, previous, formData);
}

async function deleteProgramFor(dataset: "programs" | "international", formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!mongoose.isValidObjectId(id)) return;
  await connectDb();
  const ProgramModel = dataset === "international" ? InternationalProgram : Program;
  const basePath = dataset === "international" ? "/admin/international" : "/admin/programs";
  await ProgramModel.findByIdAndDelete(id);
  revalidatePath(basePath);
  redirect(basePath);
}

export async function deleteProgram(formData: FormData) { return deleteProgramFor("programs", formData); }
export async function deleteInternationalProgram(formData: FormData) { return deleteProgramFor("international", formData); }
