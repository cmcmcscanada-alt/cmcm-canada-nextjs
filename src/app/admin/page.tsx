import Link from "next/link";
import { Card, PageHeader, btnPrimary, btnOutline } from "@/components/ui";
import { connectDb } from "@/lib/db";
import { Devotion } from "@/lib/models/Devotion";
import { LoginLog } from "@/lib/models/LoginLog";
import { Program } from "@/lib/models/Program";
import { PrayerRequest } from "@/lib/models/PrayerRequest";
import { churchToday, formatYmd } from "@/lib/time";

export default async function Dashboard() {
  await connectDb();
  const today = churchToday();
  const [todays, scheduled, upcoming, repeating, newPrayers, failedLogins] = await Promise.all([
    Devotion.findOne({ date: today }).lean(),
    Devotion.countDocuments({ date: { $gt: today } }),
    Program.countDocuments({ recurring: { $ne: true }, startsAt: { $gte: new Date() } }),
    Program.countDocuments({ recurring: true }),
    PrayerRequest.countDocuments({ status: "new" }),
    LoginLog.countDocuments({ success: false, createdAt: { $gte: new Date(Date.now() - 24 * 3600 * 1000) } }),
  ]);

  return (
    <>
      <PageHeader title="Dashboard" subtitle={formatYmd(today)} />
      {failedLogins > 0 ? (
        <Card className="mb-4 border-amber-300 bg-amber-50">
          <p className="text-sm text-amber-900">
            {failedLogins} failed sign-in {failedLogins === 1 ? "attempt" : "attempts"} in the last 24 hours. <Link href="/admin/logins?result=failed" className="font-medium underline">See the login log</Link>
          </p>
        </Card>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className={todays ? "" : "border-amber-300 bg-amber-50"}>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Today’s devotion</div>
          {todays ? (
            <>
              <div className="mt-2 font-serif text-xl text-[#0B1F44]">{todays.theme}</div>
              <div className="mt-1 text-sm text-slate-600">{todays.basicText}</div>
              <div className="mt-4"><Link href={`/admin/devotions/${todays._id}`} className={btnOutline}>Edit</Link></div>
            </>
          ) : (
            <>
              <div className="mt-2 text-lg text-amber-900">Not posted yet</div>
              <p className="mt-1 text-sm text-amber-900/80">The app shows the latest earlier devotion until you post today’s.</p>
              <div className="mt-4"><Link href={`/admin/devotions/new?date=${today}`} className={btnPrimary}>Post today’s devotion</Link></div>
            </>
          )}
        </Card>

        <Card>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Devotions ready ahead</div>
          <div className="mt-2 text-3xl font-semibold text-[#0B1F44]">{scheduled}</div>
          <p className="mt-1 text-sm text-slate-600">Prepared for days after today. They appear in the app on their own date.</p>
          <div className="mt-4"><Link href="/admin/devotions/new" className={btnOutline}>Add the next one</Link></div>
        </Card>

        <Card>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Upcoming one-time programs</div>
          <div className="mt-2 text-3xl font-semibold text-[#0B1F44]">{upcoming}</div>
          <p className="mt-1 text-sm text-slate-600">plus {repeating} repeating {repeating === 1 ? "service" : "services"}</p>
          <div className="mt-4"><Link href="/admin/programs" className={btnOutline}>Manage programs</Link></div>
        </Card>

        <Card>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">New prayer requests</div>
          <div className="mt-2 text-3xl font-semibold text-[#0B1F44]">{newPrayers}</div>
          <div className="mt-4"><Link href="/admin/prayer" className={btnOutline}>Read requests</Link></div>
        </Card>
      </div>
    </>
  );
}
