import { PageHeader } from "@/components/ui";
import { churchToday } from "@/lib/time";
import { saveProgram } from "../actions";
import { blankProgram } from "../blank";
import { ProgramForm } from "../ProgramForm";
import { connectDb } from "@/lib/db";
import { getResourceOptions } from "@/lib/reusableResources";
import { INTERNATIONAL_TIME_ZONE } from "@/lib/timezones";

export default async function NewProgram() {
  await connectDb();
  const resources = await getResourceOptions();
  const today = churchToday(Date.now(), INTERNATIONAL_TIME_ZONE);
  return (
    <>
      <PageHeader title="New international service" subtitle="Times default to Nigeria time (Lagos). People see the service time in their own time zone." />
      <ProgramForm action={saveProgram.bind(null, "new")} submitLabel="Save service" initial={{ ...blankProgram(today), timeZone: INTERNATIONAL_TIME_ZONE }} resources={resources} basePath="/admin/international" />
    </>
  );
}
