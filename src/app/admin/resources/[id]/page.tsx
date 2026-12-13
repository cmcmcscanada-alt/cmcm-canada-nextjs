import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { PageHeader } from "@/components/ui";
import { connectDb } from "@/lib/db";
import { ReusableResource } from "@/lib/models/ReusableResource";
import { resourceOption } from "@/lib/reusableResources";
import { ResourceForm } from "../ResourceForm";
import { saveReusableResource } from "../actions";

export default async function EditResourcePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectDb();
  const resource = await ReusableResource.findById(id).lean();
  if (!resource) notFound();
  return <><PageHeader title={`Edit ${resource.kind === "location" ? "location" : "streaming links"}`} subtitle="Changes are reflected in every program that uses this saved detail." /><ResourceForm action={saveReusableResource.bind(null, id)} initial={resourceOption(resource)} lockedKind /></>;
}
