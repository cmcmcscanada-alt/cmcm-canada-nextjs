import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { DeleteForm } from "@/components/DeleteForm";
import { PageHeader } from "@/components/ui";
import { connectDb } from "@/lib/db";
import { Program } from "@/lib/models/Program";
import { churchToday, utcToLocal } from "@/lib/time";
import { deleteProgram, saveProgram } from "../actions";
import { blankProgram } from "../blank";
import { ProgramForm, type ProgramFormValues } from "../ProgramForm";
import { getResourceOptions } from "@/lib/reusableResources";

// "09:00" plus 90 minutes -> "10:30" (wraps past midnight).
function addMinutes(hhmm: string, minutes: number): string {
  const total = (Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3)) + minutes) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export default async function EditProgram({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectDb();
  const e = await Program.findById(id).lean();
  if (!e) notFound();
  const resources = await getResourceOptions();
  const savedLocation = resources.find((item) => item.id === e.locationResource?.toString());
  const savedLinks = resources.find((item) => item.id === e.linksResource?.toString());

  const r = e.recurrence;
  const initial: ProgramFormValues = {
    ...blankProgram(churchToday()),
    title: e.title,
    theme: e.theme ?? "",
    description: e.description ?? "",
    imageUrl: e.imageUrl ?? "",
    imagePublicId: e.imagePublicId ?? "",
    repeat: e.recurring && r ? r.kind : "none",
    start: utcToLocal(e.startsAt, e.timeZone || undefined),
    end: e.endsAt ? utcToLocal(e.endsAt, e.timeZone || undefined) : "",
    weekdays: r?.weekdays ?? [],
    day: String(r?.day ?? 1),
    skipWeekdays: r?.skipWeekdays ?? [],
    ordinal: String(r?.ordinal ?? 1),
    weekday: String(r?.weekday ?? 5),
    time: e.time ?? "19:00",
    endTime: e.time && e.durationMinutes ? addMinutes(e.time, e.durationMinutes) : "",
    dayTimes: Object.fromEntries(Object.entries(e.dayTimes ?? {}).map(([day, value]) => [day, { time: value.time, endTime: addMinutes(value.time, value.durationMinutes) }])),
    seriesStart: e.seriesStart ?? churchToday(),
    seriesEnd: e.seriesEnd ?? "",
    skipDates: e.skipDates ?? [],
    skipMonths: e.skipMonths ?? [],
    timeZone: e.timeZone ?? "",
    format: e.format,
    location: savedLocation?.location ?? e.location ?? "",
    address: savedLocation?.address ?? e.address ?? "",
    locationResource: savedLocation?.id ?? "",
    platforms: savedLinks ? Object.keys(savedLinks.links ?? {}) : e.platforms ?? [],
    links: { ...(savedLinks?.links ?? e.links ?? {}) },
    linksResource: savedLinks?.id ?? "",
  };

  return (
    <>
      <PageHeader title="Edit program" subtitle={e.recurring ? "Changes apply to every future date of this repeating program." : undefined} />
      <ProgramForm action={saveProgram.bind(null, id)} submitLabel="Save changes" initial={initial} resources={resources} />
      <DeleteForm action={deleteProgram} id={id} label={e.recurring ? "Delete this repeating program" : "Delete this program"} message={`Delete “${e.title}”?${e.recurring ? " Every future date will disappear from the app." : ""}`} />
    </>
  );
}
