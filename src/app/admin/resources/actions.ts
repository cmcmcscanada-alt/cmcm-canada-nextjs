"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { PLATFORMS } from "@/lib/models/Program";
import { ReusableResource } from "@/lib/models/ReusableResource";

const url = z.string().trim().refine((value) => value === "" || /^https?:\/\/\S+$/i.test(value), "Links must start with http:// or https://");

export type ResourceFormState = { error?: string } | undefined;

async function saveResourceFor(id: string, _prev: ResourceFormState, formData: FormData): Promise<ResourceFormState> {
  await requireAdmin();
  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const kind = text("kind");
  if (kind !== "location" && kind !== "links") return { error: "Choose a saved location or link set." };
  const name = z.string().min(1, "Enter a name for this saved detail.").max(120).safeParse(text("name"));
  if (!name.success) return { error: name.error.issues[0]?.message ?? "Enter a name." };

  const data: Record<string, unknown> = { kind, name: name.data };
  if (kind === "location") {
    const location = z.string().min(1, "Enter a place name.").max(200).safeParse(text("location"));
    const address = z.string().max(300).safeParse(text("address"));
    if (!location.success) return { error: location.error.issues[0]?.message ?? "Enter a place name." };
    if (!address.success) return { error: "The address is too long." };
    data.location = location.data;
    data.address = address.data || undefined;
  } else {
    const links: Record<string, string> = {};
    for (const platform of PLATFORMS) {
      const parsed = url.safeParse(text(`link_${platform}`));
      if (!parsed.success) return { error: `${platform}: ${parsed.error.issues[0]?.message ?? "Enter a valid link."}` };
      if (parsed.data) links[platform] = parsed.data;
    }
    if (Object.keys(links).length === 0) return { error: "Enter at least one streaming link." };
    data.links = links;
  }

  await connectDb();
  if (id === "new") {
    await ReusableResource.create(data);
  } else {
    if (!mongoose.isValidObjectId(id)) return { error: "That saved detail no longer exists." };
    await ReusableResource.findByIdAndUpdate(id, { $set: data });
  }
  revalidatePath("/admin/resources");
  revalidatePath("/admin/programs");
  revalidatePath("/admin/international");
  revalidatePath("/api/programs");
  revalidatePath("/api/international");
  redirect("/admin/resources");
}

export async function saveReusableResource(id: string, previous: ResourceFormState, formData: FormData) {
  return saveResourceFor(id, previous, formData);
}
