"use server";
/** Marking a contact message as handled (or new again), or deleting it. */
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { CONTACT_STATUSES, ContactMessage, type ContactStatus } from "@/lib/models/ContactMessage";

export async function setMessageStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as ContactStatus;
  if (!mongoose.isValidObjectId(id) || !CONTACT_STATUSES.includes(status)) return;
  await connectDb();
  await ContactMessage.findByIdAndUpdate(id, { status });
  revalidatePath("/admin/messages");
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!mongoose.isValidObjectId(id)) return;
  await connectDb();
  await ContactMessage.findByIdAndDelete(id);
  revalidatePath("/admin/messages");
}
