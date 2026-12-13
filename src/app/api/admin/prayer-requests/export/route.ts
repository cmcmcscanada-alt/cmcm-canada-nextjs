import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { csvDocument } from "@/lib/csv";
import { PrayerRequest, STATUSES, type Status } from "@/lib/models/PrayerRequest";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await requireAdmin();
  const statusParam = new URL(request.url).searchParams.get("status") ?? "new";
  const status: Status | "all" = statusParam === "all" ? "all" : (STATUSES as readonly string[]).includes(statusParam) ? statusParam as Status : "new";
  await connectDb();
  const records = await PrayerRequest.find(status === "all" ? {} : { status }).sort({ createdAt: -1 }).lean();
  const csv = csvDocument(
    ["Submitted (UTC)", "Name", "Contact", "Prayer request", "Status"],
    records.map((item) => [item.createdAt, item.name || "Anonymous", item.contact, item.request, item.status]),
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="cmcm-prayer-requests-${status}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
