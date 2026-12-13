import Link from "next/link";
import { ConfirmButton } from "@/components/ConfirmButton";
import { CsvExportActions } from "@/components/CsvExportActions";
import { btnDanger, btnOutline, Card, PageHeader, Pill } from "@/components/ui";
import { connectDb } from "@/lib/db";
import { PrayerRequest, STATUSES, type Status } from "@/lib/models/PrayerRequest";
import { formatChurchDateTime } from "@/lib/time";
import { deletePrayer, setPrayerStatus } from "./actions";

const TABS: { key: Status | "all"; label: string }[] = [
  { key: "new", label: "New" },
  { key: "prayed", label: "Prayed for" },
  { key: "archived", label: "Archived" },
  { key: "all", label: "All" },
];

export default async function PrayerPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const current = (STATUSES as readonly string[]).includes(status ?? "") ? (status as Status) : status === "all" ? "all" : "new";

  await connectDb();
  const [requests, counts] = await Promise.all([
    PrayerRequest.find(current === "all" ? {} : { status: current }).sort({ createdAt: -1 }).limit(200).lean(),
    PrayerRequest.aggregate<{ _id: Status; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);
  const count = (s: Status) => counts.find((c) => c._id === s)?.n ?? 0;

  return (
    <>
      <PageHeader title="Prayer requests" subtitle="Sent from the app. Contact details are private: only share them with the prayer team." />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <Link key={t.key} href={`/admin/prayer?status=${t.key}`} className={`rounded-full border px-3 py-1 text-sm ${current === t.key ? "border-[#1B3A6B] bg-[#1B3A6B] text-white" : "border-slate-300 bg-white text-[#1B3A6B]"}`}>
              {t.label}{t.key !== "all" ? ` (${count(t.key)})` : ""}
            </Link>
          ))}
        </div>
        <CsvExportActions href={`/api/admin/prayer-requests/export?status=${current}`} filename={`cmcm-prayer-requests-${current}.csv`} subject={`CMCM prayer requests (${current})`} />
      </div>

      {requests.length === 0 ? (
        <Card><p className="text-sm text-slate-600">Nothing here.</p></Card>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <Card key={r._id.toString()} className="!p-4">
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <span className="font-medium text-slate-800">{r.name || "Anonymous"}</span>
                <span>·</span>
                <span>{formatChurchDateTime(r.createdAt)}</span>
                {r.status === "new" ? <Pill tone="gold">New</Pill> : r.status === "prayed" ? <Pill tone="green">Prayed for</Pill> : <Pill>Archived</Pill>}
              </div>
              {r.contact ? <div className="mt-1 text-sm text-slate-600">Contact: {r.contact}</div> : null}
              <p className="mt-3 whitespace-pre-wrap text-slate-900">{r.request}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {r.status !== "prayed" ? (
                  <form action={setPrayerStatus}>
                    <input type="hidden" name="id" value={r._id.toString()} />
                    <input type="hidden" name="status" value="prayed" />
                    <button type="submit" className={btnOutline}>Mark as prayed for</button>
                  </form>
                ) : null}
                {r.status !== "archived" ? (
                  <form action={setPrayerStatus}>
                    <input type="hidden" name="id" value={r._id.toString()} />
                    <input type="hidden" name="status" value="archived" />
                    <button type="submit" className={btnOutline}>Archive</button>
                  </form>
                ) : null}
                <form action={deletePrayer}>
                  <input type="hidden" name="id" value={r._id.toString()} />
                  <ConfirmButton message="Delete this prayer request for good?" className={btnDanger}>Delete</ConfirmButton>
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
