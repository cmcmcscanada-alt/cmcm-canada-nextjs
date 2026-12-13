import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { PageHeader } from "@/components/ui";
import { connectDb } from "@/lib/db";
import { paragraphsToText } from "@/lib/devotion-parser";
import { Devotion } from "@/lib/models/Devotion";
import { DeleteForm } from "@/components/DeleteForm";
import { formatYmd } from "@/lib/time";
import { deleteDevotion, saveDevotion } from "../actions";
import { DevotionForm } from "../DevotionForm";

export default async function EditDevotion({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectDb();
  const d = await Devotion.findById(id).lean();
  if (!d) notFound();
  return (
    <>
      <PageHeader title="Edit devotion" />
      <DevotionForm
        action={saveDevotion.bind(null, id)}
        submitLabel="Save changes"
        initial={{ date: d.date, theme: d.theme, basicText: d.basicText, keyVerseText: d.keyVerse.text, keyVerseRef: d.keyVerse.reference, body: paragraphsToText(d.body), prayers: d.prayers.join("\n") }}
      />
      <DeleteForm action={deleteDevotion} id={id} label="Delete this devotion" message={`Delete the devotion for ${formatYmd(d.date)}?`} />
    </>
  );
}
