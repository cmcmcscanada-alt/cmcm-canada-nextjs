import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { csvDocument } from "@/lib/csv";
import { Testimony, TESTIMONY_STATUSES, type TestimonyStatus } from "@/lib/models/Testimony";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await requireAdmin();
  const statusParam = new URL(request.url).searchParams.get("status") ?? "new";
  const status: TestimonyStatus | "all" = statusParam === "all" ? "all" : (TESTIMONY_STATUSES as readonly string[]).includes(statusParam) ? statusParam as TestimonyStatus : "new";
  await connectDb();
  const records = await Testimony.find(status === "all" ? {} : { status }).sort({ createdAt: -1 }).lean();
  const csv = csvDocument(
    ["Submitted (UTC)", "Name", "Email", "Testimony", "Permission to share", "Status"],
    records.map((item) => [item.createdAt, item.name || "Anonymous", item.email, item.testimony, item.permissionToShare ? "Yes" : "No", item.status]),
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="cmcm-testimonies-${status}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
