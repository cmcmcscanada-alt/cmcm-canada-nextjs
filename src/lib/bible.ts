/**
 * Bible passages for the app (the "Basic text" of a devotion).
 * They come from the free https://bible-api.com service (no key needed; it asks for no more than
 * 15 requests per 30 seconds from one address, so every passage is saved in our database after
 * the first time and served from there).
 *
 * Translations: KJV (the default, matching the church's devotions) and WEB.
 */
import { connectDb } from "@/lib/db";
import { BibleCache } from "@/lib/models/BibleCache";

export const TRANSLATIONS = { kjv: "KJV", web: "WEB" } as const;
export type TranslationId = keyof typeof TRANSLATIONS;

export type Verse = { chapter: number; verse: number; text: string };
export type Passage = { reference: string; verses: Verse[] };
export type PassageResult = { reference: string; translation: string; passages: Passage[] };

// An error with the HTTP status the API should answer with.
export class BibleError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// Tidies what a person typed: "Psalm 103:1 – 6." becomes "Psalm 103:1-6".
export function normalizeRef(raw: string): string {
  return raw
    .replace(/[–—]/g, "-")
    .replace(/\s*([:,-])\s*/g, "$1")
    .replace(/\s+/g, " ")
    .replace(/[.;]+$/, "")
    .trim();
}

// Book name (1 John, Song of Solomon...), chapter, and optionally verses: 3:16  3:16-18  3:16,19-20
const REF = /^(?:[1-3] ?)?[A-Za-z]+(?: (?:of )?[A-Za-z]+){0,3} \d{1,3}(?::\d{1,3}(?:-\d{1,3})?(?:,\d{1,3}(?:-\d{1,3})?)*)?$/;
export const isValidRef = (ref: string) => ref.length <= 60 && REF.test(ref);

type UpstreamVerse = { chapter?: number; verse?: number; text?: string };

// Asks bible-api.com for one passage.
export async function fetchFromUpstream(ref: string, translation: TranslationId, fetcher: typeof fetch = fetch): Promise<{ reference: string; verses: Verse[] }> {
  const url = `https://bible-api.com/${ref.replace(/ /g, "+")}?translation=${translation}`;
  let res: Response;
  try {
    res = await fetcher(url, { signal: AbortSignal.timeout(8000), headers: { Accept: "application/json" } });
  } catch {
    throw new BibleError(502, "The Bible service could not be reached. Please try again.");
  }
  if (res.status === 404) throw new BibleError(404, `Couldn't find “${ref}”. Check the book name and verse numbers.`);
  if (res.status === 429) throw new BibleError(503, "The Bible service is busy. Please try again in a minute.");
  if (!res.ok) throw new BibleError(502, "The Bible service had a problem. Please try again.");

  const data = (await res.json().catch(() => null)) as { reference?: string; verses?: UpstreamVerse[]; error?: string } | null;
  if (!data || data.error || !Array.isArray(data.verses) || data.verses.length === 0) throw new BibleError(404, `Couldn't find “${ref}”. Check the book name and verse numbers.`);
  const verses = data.verses
    .filter((v) => v.text && v.verse)
    .map((v) => ({ chapter: Number(v.chapter ?? 1), verse: Number(v.verse), text: String(v.text).replace(/\s+/g, " ").trim() }));
  return { reference: data.reference?.trim() || ref, verses };
}

// One passage, from our saved copy if we have it, otherwise from the Bible API (and then saved).
async function getOne(ref: string, translation: TranslationId): Promise<Passage> {
  await connectDb();
  const key = `${translation}|${ref.toLowerCase()}`;
  const saved = await BibleCache.findOne({ key }).lean();
  if (saved) return { reference: saved.reference, verses: saved.verses.map((v) => ({ chapter: v.chapter, verse: v.verse, text: v.text })) };

  let found;
  try {
    found = await fetchFromUpstream(ref, translation);
  } catch (error) {
    // The service may only know "Psalms": try that spelling once.
    if (error instanceof BibleError && error.status === 404 && /^psalm /i.test(ref)) found = await fetchFromUpstream(ref.replace(/^psalm /i, "Psalms "), translation);
    else throw error;
  }
  await BibleCache.updateOne({ key }, { $set: { key, reference: found.reference, translation, verses: found.verses } }, { upsert: true }).catch(() => {});
  return found;
}

// The text of a "Basic text" such as "Psalm 103:1-6", or several passages separated by ";".
export async function getPassages(raw: string, translation: TranslationId = "kjv"): Promise<PassageResult> {
  const refs = raw.split(";").map(normalizeRef).filter(Boolean).slice(0, 4);
  if (refs.length === 0) throw new BibleError(400, "Enter a passage, for example John 3:16.");
  for (const ref of refs) if (!isValidRef(ref)) throw new BibleError(400, `“${ref}” doesn't look like a Bible reference. Try a form like John 3:16 or Psalm 103:1-6.`);
  const passages = await Promise.all(refs.map((ref) => getOne(ref, translation)));
  return { reference: passages.map((p) => p.reference).join("; "), translation: TRANSLATIONS[translation], passages };
}
