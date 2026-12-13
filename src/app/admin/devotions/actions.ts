"use server";
/** Saving and deleting devotions. Every action checks the admin login first. */
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getPassages } from "@/lib/bible";
import { connectDb } from "@/lib/db";
import { textToParagraphs, textToPrayers } from "@/lib/devotion-parser";
import { Devotion } from "@/lib/models/Devotion";
import { sendLateDevotionNotifications } from "@/lib/devotion-notifications";

export type DevotionFormState = { error?: string } | undefined;

const schema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date."),
  theme: z.string().trim().min(1, "Enter the theme.").max(200),
  basicText: z.string().trim().min(1, "Enter the basic text.").max(200),
  keyVerseText: z.string().trim().min(1, "Enter the key verse.").max(1000),
  keyVerseRef: z.string().trim().min(1, "Enter the key verse reference.").max(100),
  body: z.array(z.string()).min(1, "Enter the message."),
  prayers: z.array(z.string()),
});

// Creates a devotion (id = "new") or updates one. Bound to an id in the page: saveDevotion.bind(null, id).
export async function saveDevotion(id: string, _prev: DevotionFormState, formData: FormData): Promise<DevotionFormState> {
  await requireAdmin();
  const parsed = schema.safeParse({
    date: formData.get("date"),
    theme: formData.get("theme"),
    basicText: formData.get("basicText"),
    keyVerseText: formData.get("keyVerseText"),
    keyVerseRef: formData.get("keyVerseRef"),
    body: textToParagraphs(String(formData.get("body") ?? "")),
    prayers: textToPrayers(String(formData.get("prayers") ?? "")),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const v = parsed.data;
  const data = { date: v.date, theme: v.theme, basicText: v.basicText, keyVerse: { text: v.keyVerseText, reference: v.keyVerseRef }, body: v.body, prayers: v.prayers };

  await connectDb();
  try {
    if (id === "new") await Devotion.create(data);
    else {
      if (!mongoose.isValidObjectId(id)) return { error: "That devotion no longer exists." };
      await Devotion.findByIdAndUpdate(id, data, { runValidators: true });
    }
  } catch (error) {
    // 11000 = a devotion for that date already exists (the date must be unique).
    if ((error as { code?: number }).code === 11000) return { error: "There is already a devotion for that date. Open it from the list to edit it." };
    throw error;
  }
  // Send late reminders as part of the save request, so the notification work completes before
  // the admin is redirected. Run this on edits too: an existing draft may be completed after the
  // subscriber's reminder time. The sender checks the date and deduplicates each device.
  try {
    await sendLateDevotionNotifications(v.date);
  } catch (error) {
    console.error("Could not send late devotion notifications:", error);
  }

  // Fetch and save the passage text after the response, so the app's first reader gets it instantly.
  // If it fails (a typo in the reference, say), nothing is lost.
  after(() => getPassages(v.basicText).catch(() => {}));
  revalidatePath("/admin/devotions");
  redirect("/admin/devotions");
}

export async function deleteDevotion(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!mongoose.isValidObjectId(id)) return;
  await connectDb();
  await Devotion.findByIdAndDelete(id);
  revalidatePath("/admin/devotions");
  redirect("/admin/devotions");
}
