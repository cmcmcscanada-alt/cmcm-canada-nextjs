"use server";
/** Changing the status of a prayer request, or deleting it. */
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { PrayerRequest, STATUSES, type Status } from "@/lib/models/PrayerRequest";

export async function setPrayerStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as Status;
  if (!mongoose.isValidObjectId(id) || !STATUSES.includes(status)) return;
  await connectDb();
  await PrayerRequest.findByIdAndUpdate(id, { status });
  revalidatePath("/admin/prayer");
}

export async function deletePrayer(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!mongoose.isValidObjectId(id)) return;
  await connectDb();
  await PrayerRequest.findByIdAndDelete(id);
  revalidatePath("/admin/prayer");
}
