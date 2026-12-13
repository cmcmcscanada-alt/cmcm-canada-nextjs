/**
 * GET /api/programs: every program the app should know about, as plain dated programs.
 * The work is done by loadPrograms() in src/lib/programFeed.ts, which the website's Events page
 * shares. The app hides programs that are over.
 */
import { NextResponse } from "next/server";
import { loadPrograms } from "@/lib/programFeed";

export const dynamic = "force-dynamic";

export async function GET() {
  const programs = await loadPrograms();
  return NextResponse.json(programs, { headers: { "Cache-Control": "no-store" } });
}
