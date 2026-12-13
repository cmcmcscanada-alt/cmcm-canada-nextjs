import { PageHeader } from "@/components/ui";
import { ResourceForm } from "../ResourceForm";
import { saveReusableResource } from "../actions";

export default function NewResourcePage() {
  return <><PageHeader title="Add saved detail" subtitle="Create a location or a set of streaming links to reuse across programs." /><ResourceForm action={saveReusableResource.bind(null, "new")} initial={{ id: "", kind: "location", name: "" }} /></>;
}
