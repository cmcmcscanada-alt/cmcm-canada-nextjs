import Link from "next/link";
import { ConfirmButton } from "@/components/ConfirmButton";
import { CsvExportActions } from "@/components/CsvExportActions";
import { btnDanger, btnOutline, Card, PageHeader, Pill } from "@/components/ui";
import { connectDb } from "@/lib/db";
import { Testimony } from "@/lib/models/Testimony";
import { formatChurchDateTime } from "@/lib/time";
import { deleteTestimony, markTestimonyReviewed } from "./actions";

export default async function TestimoniesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const current = status === "all" ? "all" : status === "reviewed" ? "reviewed" : "new";
  await connectDb();
  const [testimonies, counts] = await Promise.all([
    Testimony.find(current === "all" ? {} : { status: current }).sort({ createdAt: -1 }).limit(200).lean(),
    Testimony.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);
  const count = (key: string) => counts.find((item) => item._id === key)?.n ?? 0;
  const tabs = [
    { key: "new", label: "New" },
    { key: "reviewed", label: "Reviewed" },
    { key: "all", label: "All" },
  ];

  return (
    <>
      <PageHeader title="Testimonies" subtitle="Submitted testimonies are private until your team chooses to share them. Permission is recorded with each submission." />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <Link key={tab.key} href={`/admin/testimonies?status=${tab.key}`} className={`rounded-full border px-3 py-1 text-sm ${current === tab.key ? "border-[#1B3A6B] bg-[#1B3A6B] text-white" : "border-slate-300 bg-white text-[#1B3A6B]"}`}>
              {tab.label}{tab.key !== "all" ? ` (${count(tab.key)})` : ""}
            </Link>
          ))}
        </div>
        <CsvExportActions href={`/api/admin/testimonies/export?status=${current}`} filename={`cmcm-testimonies-${current}.csv`} subject={`CMCM testimonies (${current})`} />
      </div>

      {testimonies.length === 0 ? (
        <Card><p className="text-sm text-slate-600">Nothing here.</p></Card>
      ) : (
        <div className="space-y-3">
          {testimonies.map((testimony) => (
            <Card key={testimony._id.toString()} className="!p-4">
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <span className="font-medium text-slate-800">{testimony.name || "Anonymous"}</span>
                <span>·</span>
                <span>{formatChurchDateTime(testimony.createdAt)}</span>
                {testimony.status === "new" ? <Pill tone="gold">New</Pill> : <Pill tone="green">Reviewed</Pill>}
              </div>
              {testimony.email ? <a href={`mailto:${testimony.email}`} className="mt-1 inline-block text-sm text-slate-600 underline">{testimony.email}</a> : null}
              <p className="mt-3 whitespace-pre-wrap break-words text-slate-900">{testimony.testimony}</p>
              <p className="mt-3 text-sm text-slate-600">{testimony.permissionToShare ? "Permission to share was given." : "No permission to share was given."}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {testimony.status !== "reviewed" ? (
                  <form action={markTestimonyReviewed}>
                    <input type="hidden" name="id" value={testimony._id.toString()} />
                    <button type="submit" className={btnOutline}>Mark as reviewed</button>
                  </form>
                ) : null}
                <form action={deleteTestimony}>
                  <input type="hidden" name="id" value={testimony._id.toString()} />
                  <ConfirmButton message="Delete this testimony for good?" className={btnDanger}>Delete</ConfirmButton>
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
