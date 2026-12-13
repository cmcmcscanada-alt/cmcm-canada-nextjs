import Link from "next/link";
import { Card, PageHeader, btnPrimary, btnOutline } from "@/components/ui";
import { connectDb } from "@/lib/db";
import { InternationalProgram, Program } from "@/lib/models/Program";
import { ReusableResource } from "@/lib/models/ReusableResource";

export default async function ResourcesPage() {
  await connectDb();
  const [resources, programs, internationalPrograms] = await Promise.all([
    ReusableResource.find().sort({ kind: 1, name: 1 }).lean(),
    Program.find({}, { locationResource: 1, linksResource: 1 }).lean(),
    InternationalProgram.find({}, { locationResource: 1, linksResource: 1 }).lean(),
  ]);
  const usage = new Map<string, number>();
  for (const program of [...programs, ...internationalPrograms]) {
    for (const id of [program.locationResource, program.linksResource]) {
      if (id) usage.set(id.toString(), (usage.get(id.toString()) ?? 0) + 1);
    }
  }

  return (
    <>
      <PageHeader title="Shared details" subtitle="Save locations and streaming links once for regular and International services." action={<Link href="/admin/resources/new" className={`${btnPrimary} w-full sm:w-auto`}>Add saved detail</Link>} />
      {resources.length === 0 ? (
        <Card><p className="text-sm text-slate-600">No saved details yet. Add a location or streaming link set to reuse it in programs.</p></Card>
      ) : (
        <div className="space-y-3">
          {resources.map((resource) => (
            <Card key={resource._id.toString()} className="flex flex-wrap items-center justify-between gap-3 !p-4">
              <div className="min-w-0">
                <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{resource.kind === "location" ? "Location" : "Streaming links"} · Used by {usage.get(resource._id.toString()) ?? 0} programs</div>
                <div className="font-medium text-[#0B1F44]">{resource.name}</div>
                {resource.kind === "location" ? <div className="text-sm text-slate-600">{resource.location}{resource.address ? ` · ${resource.address}` : ""}</div> : <div className="text-sm text-slate-600">{Object.keys(resource.links ?? {}).join(", ")}</div>}
              </div>
              <Link href={`/admin/resources/${resource._id}`} className={btnOutline}>Edit</Link>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
