import Link from "next/link";
import { ConfirmButton } from "@/components/ConfirmButton";
import { btnDanger, btnOutline, btnPrimary, Card, PageHeader, Pill } from "@/components/ui";
import { connectDb } from "@/lib/db";
import { Devotion } from "@/lib/models/Devotion";
import { churchToday, formatYmd } from "@/lib/time";
import { deleteDevotion } from "./actions";

export default async function DevotionsPage() {
  await connectDb();
  const today = churchToday();
  const devotions = await Devotion.find().sort({ date: -1 }).limit(90).lean();

  return (
    <>
      <PageHeader title="Devotions" subtitle="One devotion per day. Prepare them ahead: each appears in the app on its date." action={<Link href="/admin/devotions/new" className={`${btnPrimary} w-full sm:w-auto`}>New devotion</Link>} />
      {devotions.length === 0 ? (
        <Card><p className="text-sm text-slate-600">No devotions yet. Add the first one.</p></Card>
      ) : (
        <div className="space-y-3">
          {devotions.map((d) => (
            <Card key={d._id.toString()} className="flex flex-wrap items-center justify-between gap-3 !p-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">{formatYmd(d.date)}</span>
                  {d.date === today ? <Pill tone="green">Today</Pill> : d.date > today ? <Pill tone="gold">Scheduled</Pill> : null}
                </div>
                <div className="truncate font-medium text-[#0B1F44]">{d.theme}</div>
                <div className="text-sm text-slate-600">{d.basicText}</div>
              </div>
              <div className="flex gap-2">
                <Link href={`/admin/devotions/${d._id}`} className={btnOutline}>Edit</Link>
                <form action={deleteDevotion}>
                  <input type="hidden" name="id" value={d._id.toString()} />
                  <ConfirmButton message={`Delete the devotion for ${formatYmd(d.date)}?`} className={btnDanger}>Delete</ConfirmButton>
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
