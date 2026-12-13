/**
 * Reads a devotion pasted from a Word document and picks it apart, so the admin doesn't have
 * to copy each piece into its own box. It expects the church's usual layout:
 *
 *   Sunday, November 1, 2026
 *   Theme: GIVING THANKS TO GOD
 *   Basic Text: Psalm 103:1-6
 *   Key Verse: In every thing give thanks: ... concerning you, 1 Thessalonians 5:18.
 *   (the message: one paragraph per line or per blank-line-separated block)
 *   Prayer:
 *   1. First prayer point
 *   2. Second prayer point
 *
 * Whatever can't be found is left empty and listed in `notes`, to be filled in by hand.
 * This file has no dependencies so the form can run it in the browser.
 */
export type ParsedDevotion = {
  date?: string; // "2026-11-01"
  theme?: string;
  basicText?: string;
  keyVerseText?: string;
  keyVerseRef?: string;
  body: string[];
  prayers: string[];
  notes: string[]; // what could not be found
};

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const SMALL_WORDS = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "of", "on", "or", "the", "to"]);

// "Sunday, November 1, 2026" or "November 1st, 2026" -> "2026-11-01"; anything else -> undefined.
export function parseDateLine(line: string): string | undefined {
  const m = line.trim().match(/^(?:[A-Za-z]+day,?\s+)?([A-Za-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/);
  if (!m) return undefined;
  const month = MONTHS.indexOf(m[1].toLowerCase());
  if (month < 0) return undefined;
  const day = Number(m[2]);
  if (day < 1 || day > 31) return undefined;
  return `${m[3]}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

// "GIVING THANKS TO GOD" -> "Giving Thanks to God". Text that already has lower-case letters is
// left alone.
export function toTitleCase(text: string): string {
  if (text !== text.toUpperCase()) return text;
  return text
    .toLowerCase()
    .split(/\s+/)
    .map((w, i) => (i > 0 && SMALL_WORDS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

// Splits "In every thing ... concerning you, 1 Thessalonians 5:18." into the verse and its reference.
export function splitKeyVerse(raw: string): { text: string; reference?: string } {
  const cleaned = raw.trim();
  const m = cleaned.match(/^(.*?)[\s,–—-]*\(?((?:[1-3]\s?)?[A-Z][A-Za-z]+(?:\s(?:of\s)?[A-Z][A-Za-z]+)*\s\d{1,3}:\d{1,3}(?:\s?[-–]\s?\d{1,3})?)\)?\.?$/);
  const strip = (s: string) => s.trim().replace(/^[“"']+|[”"']+$/g, "").trim();
  // The verse is cut off before a comma, so give it back its full stop if it has no ending mark.
  const end = (s: string) => (/[.!?;:]$/.test(s) ? s : `${s}.`);
  if (!m || !m[1]) return { text: strip(cleaned) };
  return { text: end(strip(m[1])), reference: m[2].trim() };
}

const HEADER = /^(theme|basic\s*text|key\s*verse)\s*[:\-–]\s*(.*)$/i;
const PRAYER_HEADER = /^prayers?(\s*points?)?\s*:?\s*$/i;
const NUMBERING = /^\s*(\d+\s*[.)]|[-•*])\s*/;

export function parseDevotion(raw: string): ParsedDevotion {
  const result: ParsedDevotion = { body: [], prayers: [], notes: [] };
  // Every non-empty line is one paragraph (Word pastes either with or without blank lines).
  const lines = raw.replace(/\r\n?/g, "\n").split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);

  let inPrayers = false;
  for (const line of lines) {
    if (inPrayers) {
      result.prayers.push(line.replace(NUMBERING, "").trim());
      continue;
    }
    if (PRAYER_HEADER.test(line)) {
      inPrayers = true;
      continue;
    }
    const header = line.match(HEADER);
    if (header) {
      const kind = header[1].toLowerCase().replace(/\s+/g, "");
      const value = header[2].trim();
      if (kind === "theme") result.theme = toTitleCase(value);
      else if (kind === "basictext") result.basicText = value;
      else {
        const verse = splitKeyVerse(value);
        result.keyVerseText = verse.text;
        result.keyVerseRef = verse.reference;
      }
      continue;
    }
    const date = result.date ? undefined : parseDateLine(line);
    if (date) {
      result.date = date;
      continue;
    }
    result.body.push(line);
  }

  if (!result.date) result.notes.push("No date found: choose the date yourself.");
  if (!result.theme) result.notes.push("No “Theme:” line found.");
  if (!result.basicText) result.notes.push("No “Basic Text:” line found.");
  if (!result.keyVerseText) result.notes.push("No “Key Verse:” line found.");
  else if (!result.keyVerseRef) result.notes.push("Couldn't tell where the key verse ends and its reference begins: check both boxes.");
  if (result.body.length === 0) result.notes.push("No message paragraphs found.");
  if (result.prayers.length === 0) result.notes.push("No prayer points found (they should come after a “Prayer:” line).");
  return result;
}

// The paragraphs as one text box value: paragraphs separated by a blank line.
export const paragraphsToText = (paragraphs: string[]) => paragraphs.join("\n\n");
// ...and back again. Also used by the server when saving.
export const textToParagraphs = (text: string) => text.replace(/\r\n?/g, "\n").split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
// Prayer points: one per line, with any "1." numbering removed.
export const textToPrayers = (text: string) => text.replace(/\r\n?/g, "\n").split("\n").map((l) => l.replace(NUMBERING, "").trim()).filter(Boolean);
