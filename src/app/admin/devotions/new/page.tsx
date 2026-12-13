import { PageHeader } from "@/components/ui";
import { connectDb } from "@/lib/db";
import { Devotion } from "@/lib/models/Devotion";
import { churchToday, shiftYmd } from "@/lib/time";
import { saveDevotion } from "../actions";
import { DevotionForm } from "../DevotionForm";

// The first day from today on that has no devotion yet: the most likely one to add next.
async function nextFreeDate(): Promise<string> {
  await connectDb();
  const today = churchToday();
  const taken = new Set((await Devotion.find({ date: { $gte: today } }).select("date").lean()).map((d) => d.date));
  let date = today;
  while (taken.has(date)) date = shiftYmd(date, 1);
  return date;
}

export default async function NewDevotion({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const { date } = await searchParams;
  const initialDate = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : await nextFreeDate();
  return (
    <>
      <PageHeader title="New devotion" />
      <DevotionForm action={saveDevotion.bind(null, "new")} submitLabel="Save devotion" initial={{ date: initialDate, theme: "", basicText: "", keyVerseText: "", keyVerseRef: "", body: "", prayers: "" }} />
    </>
  );
}
