/**
 * GET /api/bible?ref=Psalm 103:1-6&translation=kjv
 * The text of a Bible passage, for the "Basic text" in the app. Answers are saved in our database
 * (see src/lib/bible.ts), so the free Bible API behind it is rarely asked.
 */
import { NextResponse } from "next/server";
import { BibleError, getPassages, TRANSLATIONS, type TranslationId } from "@/lib/bible";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!rateLimit(`bible:${clientIp(request.headers)}`, 120, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  const params = new URL(request.url).searchParams;
  const translation = (params.get("translation") ?? "kjv").toLowerCase();
  if (!(translation in TRANSLATIONS)) return NextResponse.json({ error: "Unknown translation." }, { status: 400 });

  try {
    const result = await getPassages(params.get("ref") ?? "", translation as TranslationId);
    // Scripture doesn't change: phones and the CDN may keep an answer for a day.
    return NextResponse.json(result, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
  } catch (error) {
    if (error instanceof BibleError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
