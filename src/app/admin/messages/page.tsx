import Link from "next/link";
import { ConfirmButton } from "@/components/ConfirmButton";
import { btnDanger, btnOutline, btnPrimary, Card, PageHeader, Pill } from "@/components/ui";
import { connectDb } from "@/lib/db";
import { Linkified } from "@/lib/Linkify";
import { ContactMessage, CONTACT_STATUSES, type ContactStatus } from "@/lib/models/ContactMessage";
import { formatChurchDateTime } from "@/lib/time";
import { deleteMessage, setMessageStatus } from "./actions";

const TABS: { key: ContactStatus | "all"; label: string }[] = [
  { key: "new", label: "New" },
  { key: "handled", label: "Handled" },
  { key: "all", label: "All" },
];

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const current = (CONTACT_STATUSES as readonly string[]).includes(status ?? "") ? (status as ContactStatus) : status === "all" ? "all" : "new";

  await connectDb();
  const [messages, counts] = await Promise.all([
    ContactMessage.find(current === "all" ? {} : { status: current }).sort({ createdAt: -1 }).limit(200).lean(),
    ContactMessage.aggregate<{ _id: ContactStatus; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);
  const count = (s: ContactStatus) => counts.find((c) => c._id === s)?.n ?? 0;

  return (
    <>
      <PageHeader title="Messages" subtitle="Sent from the Contact form on the website. Email addresses and phone numbers are private." />
      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.key} href={`/admin/messages?status=${t.key}`} className={`rounded-full border px-3 py-1 text-sm ${current === t.key ? "border-[#1B3A6B] bg-[#1B3A6B] text-white" : "border-slate-300 bg-white text-[#1B3A6B]"}`}>
            {t.label}{t.key !== "all" ? ` (${count(t.key)})` : ""}
          </Link>
        ))}
      </div>

      {messages.length === 0 ? (
        <Card><p className="text-sm text-slate-600">Nothing here.</p></Card>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <Card key={m._id.toString()} className="!p-4">
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <span className="font-medium text-slate-800">{m.name}</span>
                <span>·</span>
                <span>{formatChurchDateTime(m.createdAt)}</span>
                {m.status === "new" ? <Pill tone="gold">New</Pill> : <Pill tone="green">Handled</Pill>}
                {m.branch ? <Pill tone="blue">{m.branch}</Pill> : null}
              </div>
              <div className="mt-1 flex flex-wrap gap-x-4 text-sm text-slate-600">
                <a href={`mailto:${m.email}`} className="underline">{m.email}</a>
                {m.phone ? <a href={`tel:${m.phone.replace(/[^\d+]/g, "")}`} className="underline">{m.phone}</a> : null}
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words text-slate-900"><Linkified text={m.message} /></p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message to CMCM Canada")}`} className={btnPrimary}>Reply by email</a>
                <form action={setMessageStatus}>
                  <input type="hidden" name="id" value={m._id.toString()} />
                  <input type="hidden" name="status" value={m.status === "new" ? "handled" : "new"} />
                  <button type="submit" className={btnOutline}>{m.status === "new" ? "Mark as handled" : "Mark as new"}</button>
                </form>
                <form action={deleteMessage}>
                  <input type="hidden" name="id" value={m._id.toString()} />
                  <ConfirmButton message="Delete this message for good?" className={btnDanger}>Delete</ConfirmButton>
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
