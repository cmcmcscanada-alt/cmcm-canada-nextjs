/**
 * GET /api/health: answers "ok" if the server and the database are both working.
 * Point a free uptime monitor (UptimeRobot, Better Stack...) at it. It tells you when something
 * breaks, and because each check talks to the database it also keeps the free MongoDB Atlas
 * cluster from being paused for inactivity.
 */
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const mongoose = await connectDb();
    await mongoose.connection.db!.admin().ping();
    return NextResponse.json({ ok: true, time: new Date().toISOString() });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
