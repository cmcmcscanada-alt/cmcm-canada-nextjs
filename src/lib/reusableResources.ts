import { ReusableResource, type ReusableResourceDoc } from "@/lib/models/ReusableResource";
import type { ProgramDoc } from "@/lib/models/Program";

export type ReusableResourceOption = {
  id: string;
  kind: "location" | "links";
  name: string;
  location?: string;
  address?: string;
  links?: Record<string, string>;
};

export function resourceOption(resource: ReusableResourceDoc): ReusableResourceOption {
  return {
    id: resource._id.toString(),
    kind: resource.kind,
    name: resource.name,
    location: resource.location,
    address: resource.address,
    links: Object.fromEntries(Object.entries(resource.links ?? {}).filter(([, value]) => !!value)),
  };
}

export async function getResourceOptions() {
  const resources = await ReusableResource.find().sort({ kind: 1, name: 1 }).lean();
  return resources.map(resourceOption);
}

export async function resolveProgramResources<T extends ProgramDoc>(programs: T[]): Promise<T[]> {
  const ids = [...new Set(programs.flatMap((program) => [program.locationResource, program.linksResource].filter(Boolean).map(String)))];
  if (ids.length === 0) return programs;

  const resources = await ReusableResource.find({ _id: { $in: ids } }).lean();
  const byId = new Map(resources.map((resource) => [resource._id.toString(), resource]));
  return programs.map((program) => {
    const location = program.locationResource ? byId.get(program.locationResource.toString()) : undefined;
    const links = program.linksResource ? byId.get(program.linksResource.toString()) : undefined;
    return {
      ...program,
      ...(location?.kind === "location" ? { location: location.location, address: location.address } : {}),
      ...(links?.kind === "links" ? { platforms: Object.keys(links.links ?? {}) as ProgramDoc["platforms"], links: links.links } : {}),
    };
  });
}
