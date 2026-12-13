"use server";
/** Marking a testimony as reviewed, or deleting it. */
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { Testimony } from "@/lib/models/Testimony";

export async function markTestimonyReviewed(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!mongoose.isValidObjectId(id)) return;
  await connectDb();
  await Testimony.findByIdAndUpdate(id, { status: "reviewed" });
  revalidatePath("/admin/testimonies");
}

export async function deleteTestimony(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!mongoose.isValidObjectId(id)) return;
  await connectDb();
  await Testimony.findByIdAndDelete(id);
  revalidatePath("/admin/testimonies");
}
