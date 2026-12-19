"use client";
/**
 * The devotion form. At the top, "Paste from Word": paste the whole devotion, press the
 * button, and the boxes below are filled in (date, theme, basic text, key verse, message and
 * prayer points). Check them, then save.
 */
import Link from "next/link";
import { useActionState, useState } from "react";
import type { DevotionFormState } from "./actions";
import { btnOutline, btnPrimary, Card, Field, inputCls } from "@/components/ui";
import { parseDevotion, paragraphsToText } from "@/lib/devotion-parser";

export type DevotionFormValues = { date: string; theme: string; basicText: string; keyVerseText: string; keyVerseRef: string; body: string; prayers: string };

export function DevotionForm({ action, initial, submitLabel }: { action: (prev: DevotionFormState, formData: FormData) => Promise<DevotionFormState>; initial: DevotionFormValues; submitLabel: string }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [values, setValues] = useState(initial);
  const [pasted, setPasted] = useState("");
  const [notes, setNotes] = useState<string[] | null>(null);
  // "Check passage": looks the basic text up in the Bible so a typo is caught before saving.
  const [passage, setPassage] = useState<{ state: "idle" | "loading" | "ok" | "error"; text?: string }>({ state: "idle" });
  const checkPassage = async () => {
    setPassage({ state: "loading" });
    try {
      const res = await fetch(`/api/bible?ref=${encodeURIComponent(values.basicText)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Couldn't load that passage.");
      const verses = (data.passages as { reference: string; verses: { verse: number; text: string }[] }[]).flatMap((p) => p.verses.map((v) => `${v.verse} ${v.text}`));
      setPassage({ state: "ok", text: `${data.reference} (${data.translation})\n${verses.join(" ")}` });
    } catch (error) {
      setPassage({ state: "error", text: (error as Error).message });
    }
  };

  const set = (key: keyof DevotionFormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues((v) => ({ ...v, [key]: e.target.value }));

  // Reads the pasted text and fills the boxes. Anything it couldn't find keeps its old value.
  const fill = () => {
    const p = parseDevotion(pasted);
    setValues((v) => ({
      date: p.date ?? v.date,
      theme: p.theme ?? v.theme,
      basicText: p.basicText ?? v.basicText,
      keyVerseText: p.keyVerseText ?? v.keyVerseText,
      keyVerseRef: p.keyVerseText ? p.keyVerseRef ?? "" : v.keyVerseRef,
      body: p.body.length ? paragraphsToText(p.body) : v.body,
      prayers: p.prayers.length ? p.prayers.join("\n") : v.prayers,
    }));
    if (p.basicText) setPassage({ state: "idle" });
    setNotes(p.notes);
  };

  return (
    <form action={formAction} className="space-y-6">
      <Card>
        <h2 className="font-medium text-[#0B1F44]">Paste from Word</h2>
        <p className="mb-3 mt-1 text-sm text-slate-600">Paste the whole devotion and press “Fill the form”. Basic Text and Bible Text both work. A key verse ending in v.9 or v9 uses the book and chapter from the basic text.</p>
        <textarea value={pasted} onChange={(e) => setPasted(e.target.value)} rows={5} placeholder="Sunday, November 1, 2026&#10;Theme: …&#10;Basic Text: …&#10;Key Verse: …" className={inputCls} />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" onClick={fill} disabled={!pasted.trim()} className={`${btnOutline} w-full sm:w-auto`}>Fill the form</button>
          {notes && notes.length === 0 ? <span className="text-sm text-emerald-700">Everything was found. Check it below.</span> : null}
        </div>
        {notes && notes.length > 0 ? (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-amber-800">
            {notes.map((n) => <li key={n}>{n}</li>)}
          </ul>
        ) : null}
      </Card>

      <Card className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Date" hint="The day it appears in the app.">
            <input type="date" name="date" value={values.date} onChange={set("date")} required className={inputCls} />
          </Field>
          <Field label="Theme">
            <input name="theme" value={values.theme} onChange={set("theme")} required className={inputCls} />
          </Field>
        </div>
        <div>
          <Field label="Basic text" hint="The passage to read, for example Psalm 103:1-6. In the app, readers can open it to read the passage.">
            <input name="basicText" value={values.basicText} onChange={(e) => { set("basicText")(e); setPassage({ state: "idle" }); }} required className={inputCls} />
          </Field>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button type="button" onClick={checkPassage} disabled={!values.basicText.trim() || passage.state === "loading"} className={`${btnOutline} w-full sm:w-auto`}>
              {passage.state === "loading" ? "Checking…" : "Check passage"}
            </button>
            {passage.state === "error" ? <span className="text-sm text-red-700">{passage.text}</span> : null}
          </div>
          {passage.state === "ok" ? <p className="mt-2 max-h-40 overflow-auto whitespace-pre-line rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{passage.text}</p> : null}
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <Field label="Key verse">
              <textarea name="keyVerseText" value={values.keyVerseText} onChange={set("keyVerseText")} rows={3} required className={inputCls} />
            </Field>
          </div>
          <Field label="Key verse reference">
            <input name="keyVerseRef" value={values.keyVerseRef} onChange={set("keyVerseRef")} required className={inputCls} />
          </Field>
        </div>
        <Field label="Message" hint="Leave a blank line between paragraphs.">
          <textarea name="body" value={values.body} onChange={set("body")} rows={14} required className={inputCls} />
        </Field>
        <Field label="Prayer points" hint="One per line. Numbers are added by the app, so leave them out.">
          <textarea name="prayers" value={values.prayers} onChange={set("prayers")} rows={5} className={inputCls} />
        </Field>
      </Card>

      {state?.error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p> : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:gap-3">
        <button type="submit" disabled={pending} className={`${btnPrimary} w-full sm:w-auto`}>{pending ? "Saving…" : submitLabel}</button>
        <Link href="/admin/devotions" className={`${btnOutline} w-full sm:w-auto`}>Cancel</Link>
      </div>
    </form>
  );
}
