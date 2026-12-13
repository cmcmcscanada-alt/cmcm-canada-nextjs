import { PageHeader } from "@/components/ui";
import { churchToday } from "@/lib/time";
import { saveProgram } from "../actions";
import { blankProgram } from "../blank";
import { ProgramForm } from "../ProgramForm";
import { connectDb } from "@/lib/db";
import { getResourceOptions } from "@/lib/reusableResources";

export default async function NewProgram() {
  await connectDb();
  const resources = await getResourceOptions();
  return (
    <>
      <PageHeader title="New program" subtitle="Choose a repeat schedule for daily, weekly, or monthly programs." />
      <ProgramForm action={saveProgram.bind(null, "new")} submitLabel="Save program" initial={blankProgram(churchToday())} resources={resources} />
    </>
  );
}
