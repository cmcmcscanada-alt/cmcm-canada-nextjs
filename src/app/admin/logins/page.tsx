import Link from "next/link";
import { Card, PageHeader, Pill } from "@/components/ui";
import { connectDb } from "@/lib/db";
import { describeDevice } from "@/lib/device";
import { LoginLog } from "@/lib/models/LoginLog";
import { formatChurchDateTime } from "@/lib/time";

const REASON_TEXT = { "wrong-password": "Wrong password", "unknown-email": "Unknown email", "rate-limited": "Too many attempts" } as const;

export default async function LoginLogPage({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
  const { result } = await searchParams;
  const failedOnly = result === "failed";

  await connectDb();
  const logs = await LoginLog.find(failedOnly ? { success: false } : {}).sort({ createdAt: -1 }).limit(200).lean();

  return (
    <>
      <PageHeader title="Login log" subtitle="Every sign-in attempt to this admin panel. Entries are kept for 90 days." />
      <div className="mb-4 flex gap-2">
        {[{ key: "all", label: "All attempts", href: "/admin/logins" }, { key: "failed", label: "Failed only", href: "/admin/logins?result=failed" }].map((t) => {
          const on = (t.key === "failed") === failedOnly;
          return (
            <Link key={t.key} href={t.href} className={`rounded-full border px-3 py-1 text-sm ${on ? "border-[#1B3A6B] bg-[#1B3A6B] text-white" : "border-slate-300 bg-white text-[#1B3A6B]"}`}>
              {t.label}
            </Link>
          );
        })}
      </div>

      {logs.length === 0 ? (
        <Card><p className="text-sm text-slate-600">Nothing here yet.</p></Card>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {logs.map((l) => (
              <Card key={l._id.toString()} className="!p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 break-all font-medium text-slate-900">{l.email}</div>
                  {l.success ? <Pill tone="green">Signed in</Pill> : <Pill tone="red">Failed{l.reason ? `: ${REASON_TEXT[l.reason]}` : ""}</Pill>}
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  <div className="col-span-2"><dt className="text-xs text-slate-500">When</dt><dd className="text-slate-700">{formatChurchDateTime(l.createdAt)}</dd></div>
                  <div><dt className="text-xs text-slate-500">Device</dt><dd className="break-words text-slate-700">{describeDevice(l.userAgent)}</dd></div>
                  <div><dt className="text-xs text-slate-500">Location</dt><dd className="break-words text-slate-700">{l.location || "Unknown location"}</dd></div>
                </dl>
              </Card>
            ))}
          </div>
          <Card className="hidden overflow-x-auto !p-0 md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">When</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Result</th>
                  <th className="px-4 py-3 font-medium">Device</th>
                  <th className="px-4 py-3 font-medium">Location</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l._id.toString()} className="border-b border-slate-100 last:border-0">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">{formatChurchDateTime(l.createdAt)}</td>
                    <td className="px-4 py-3 text-slate-900">{l.email}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {l.success ? <Pill tone="green">Signed in</Pill> : <Pill tone="red">Failed{l.reason ? `: ${REASON_TEXT[l.reason]}` : ""}</Pill>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">{describeDevice(l.userAgent)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">{l.location || "Unknown location"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </>
  );
}
