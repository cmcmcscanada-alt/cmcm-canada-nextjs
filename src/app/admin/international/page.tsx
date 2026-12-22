import Link from "next/link";
import { ConfirmButton } from "@/components/ConfirmButton";
import { btnDanger, btnOutline, btnPrimary, Card, PageHeader, Pill } from "@/components/ui";
import { connectDb } from "@/lib/db";
import { InternationalProgram } from "@/lib/models/Program";
import { ReusableResource } from "@/lib/models/ReusableResource";
import { describeRecurrence, toRecurrence } from "@/lib/recurrence";
import { formatDateTimeInZone, localToUtc, shiftYmd, churchToday } from "@/lib/time";
import { applyProgramRetention, programEndTime } from "@/lib/programRetention";
import { PROGRAM_CLOSE_DELAY_MS } from "@/lib/programClosing";
import { INTERNATIONAL_TIME_ZONE, timeZoneLabel } from "@/lib/timezones";
import { deleteProgram } from "./actions";

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FORMAT_LABEL = { "in-person": "In person", online: "Online", hybrid: "Hybrid" } as const;

export default async function ProgramsPage() {
  await connectDb();
  await applyProgramRetention(new Date(), InternationalProgram, INTERNATIONAL_TIME_ZONE);
  const now = Date.now();
  const [allSeries, programs] = await Promise.all([
    InternationalProgram.find({ recurring: true, $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: new Date(now) } }] }).sort({ title: 1 }).lean(),
    InternationalProgram.find({
      recurring: { $ne: true },
      expiresAt: { $gt: new Date(now) },
    }).sort({ startsAt: 1 }).lean(),
  ]);
  const series = allSeries;
  const resourceIds = [...new Set(programs.map((program) => program.locationResource?.toString()).filter((id): id is string => !!id))];
  const locationResources = await ReusableResource.find({ _id: { $in: resourceIds }, kind: "location" }).lean();
  const savedLocations = new Map(locationResources.map((resource) => [resource._id.toString(), resource]));

  return (
    <>
      <PageHeader
        title="International"
        subtitle="Manage international services independently from regular programs."
        action={<Link href="/admin/international/new" className={`${btnPrimary} w-full sm:w-auto`}>New international service</Link>}
      />

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Repeating</h2>
      {series.length === 0 ? (
        <Card className="mb-8"><p className="text-sm text-slate-600">No repeating international services yet. Create one and choose “Repeats”.</p></Card>
      ) : (
        <div className="mb-8 space-y-3">
          {series.map((e) => (
            <Card key={e._id.toString()} className="flex flex-wrap items-center justify-between gap-3 !p-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Pill tone="blue">{FORMAT_LABEL[e.format]}</Pill>
                  {e.seriesEnd ? (() => {
                    const zone = e.timeZone || INTERNATIONAL_TIME_ZONE;
                    const startsAt = e.seriesStart && e.time ? localToUtc(`${e.seriesStart}T${e.time}`, zone).getTime() : e.startsAt.getTime();
                    const endsAt = programEndTime(e, INTERNATIONAL_TIME_ZONE)?.getTime() ?? startsAt + 120 * 60_000;
                    return now < startsAt ? <Pill tone="gold">Upcoming</Pill> : now < endsAt + PROGRAM_CLOSE_DELAY_MS ? <Pill tone="green">Ongoing</Pill> : <Pill>Concluded</Pill>;
                  })() : null}
                  {e.seriesEnd ? <Pill>Until {e.seriesEnd}</Pill> : null}
                </div>
                <div className="truncate font-medium text-[#0B1F44]">{e.title}</div>
                {e.theme ? <div className="text-sm italic text-slate-600">{e.theme}</div> : null}
                <div className="text-sm text-slate-600">{e.recurrence && e.time ? describeRecurrence(toRecurrence(e.recurrence), e.time) : ""}{` (${timeZoneLabel(e.timeZone || INTERNATIONAL_TIME_ZONE)})`}</div>
                {(e.skipMonths ?? []).length > 0 ? (
                  <div className="mt-1 text-xs text-amber-800">No program in: {(e.skipMonths ?? []).map((m) => MONTH_SHORT[m - 1]).join(", ")}</div>
                ) : null}
                {(e.skipDates ?? []).filter((d) => d >= churchToday(Date.now(), INTERNATIONAL_TIME_ZONE)).length > 0 ? (
                  <div className="mt-1 text-xs text-amber-800">Skips: {(e.skipDates ?? []).filter((d) => d >= churchToday(Date.now(), INTERNATIONAL_TIME_ZONE)).slice(0, 4).join(", ")}</div>
                ) : null}
              </div>
              <div className="flex gap-2">
                <Link href={`/admin/international/${e._id}`} className={btnOutline}>Edit</Link>
                <form action={deleteProgram}>
                  <input type="hidden" name="id" value={e._id.toString()} />
                  <ConfirmButton message={`Delete “${e.title}”? Every future date will disappear from the app.`} className={btnDanger}>Delete</ConfirmButton>
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">One-time international services</h2>
      {programs.length === 0 ? (
        <Card><p className="text-sm text-slate-600">No one-time international services yet.</p></Card>
      ) : (
        <div className="space-y-3">
          {programs.map((e) => {
            const end = programEndTime(e, INTERNATIONAL_TIME_ZONE)?.getTime() ?? e.startsAt.getTime() + 120 * 60_000;
            const status = now < e.startsAt.getTime() ? "Upcoming" : now < end + PROGRAM_CLOSE_DELAY_MS ? "Ongoing" : "Concluded";
            const over = status === "Concluded";
            return (
              <Card key={e._id.toString()} className={`flex flex-wrap items-center justify-between gap-3 !p-4 ${over ? "opacity-60" : ""}`}>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-500">{formatDateTimeInZone(e.startsAt, e.timeZone || INTERNATIONAL_TIME_ZONE)} · {timeZoneLabel(e.timeZone || INTERNATIONAL_TIME_ZONE)}</span>
                    <Pill tone="blue">{FORMAT_LABEL[e.format]}</Pill>
                    <Pill tone={status === "Upcoming" ? "gold" : status === "Ongoing" ? "green" : "grey"}>{status}</Pill>
                  </div>
                  <div className="truncate font-medium text-[#0B1F44]">{e.title}</div>
                  {e.theme ? <div className="text-sm italic text-slate-600">{e.theme}</div> : null}
                  {(e.locationResource ? savedLocations.get(e.locationResource.toString())?.location : e.location) ? <div className="text-sm text-slate-600">{e.locationResource ? savedLocations.get(e.locationResource.toString())?.location : e.location}</div> : null}
                </div>
                <div className="flex gap-2">
                  <Link href={`/admin/international/${e._id}`} className={btnOutline}>Edit</Link>
                  <form action={deleteProgram}>
                    <input type="hidden" name="id" value={e._id.toString()} />
                    <ConfirmButton message={`Delete “${e.title}”?`} className={btnDanger}>Delete</ConfirmButton>
                  </form>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
