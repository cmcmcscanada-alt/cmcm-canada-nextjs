"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Card, Field, btnOutline, btnPrimary, inputCls } from "@/components/ui";
import type { ReusableResourceOption } from "@/lib/reusableResources";
import type { ResourceFormState } from "./actions";

export function ResourceForm({ action, initial, lockedKind = false, basePath = "/admin/resources" }: {
  action: (previous: ResourceFormState, formData: FormData) => Promise<ResourceFormState>;
  initial: ReusableResourceOption;
  lockedKind?: boolean;
  basePath?: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [kind, setKind] = useState(initial.kind);

  return (
    <form action={formAction} className="space-y-5">
      <Card className="space-y-4">
        <Field label="Saved detail type">
          <select name="kind" value={kind} onChange={(event) => setKind(event.target.value as typeof kind)} disabled={lockedKind} className={inputCls}>
            <option value="location">Location</option>
            <option value="links">Streaming links</option>
          </select>
          {lockedKind ? <input type="hidden" name="kind" value={kind} /> : null}
        </Field>
        <Field label="Name" hint="A short name you’ll recognize in program forms.">
          <input name="name" defaultValue={initial.name} required maxLength={120} className={inputCls} />
        </Field>
        {kind === "location" ? (
          <>
            <Field label="Place name"><input name="location" defaultValue={initial.location ?? ""} required maxLength={200} className={inputCls} /></Field>
            <Field label="Street address" hint="Used for directions in the app."><input name="address" defaultValue={initial.address ?? ""} maxLength={300} className={inputCls} /></Field>
          </>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">Add any streaming links used by this set. At least one link is required.</p>
            {(["youtube", "facebook", "instagram", "tiktok", "zoom"] as const).map((platform) => (
              <Field key={platform} label={platform[0].toUpperCase() + platform.slice(1)}>
                <input name={`link_${platform}`} type="url" placeholder="https://…" defaultValue={initial.links?.[platform] ?? ""} className={inputCls} />
              </Field>
            ))}
          </div>
        )}
      </Card>
      {state?.error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p> : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:gap-3">
        <button type="submit" disabled={pending} className={`${btnPrimary} w-full sm:w-auto`}>{pending ? "Saving…" : "Save shared detail"}</button>
        <Link href={basePath} className={`${btnOutline} w-full sm:w-auto`}>Cancel</Link>
      </div>
    </form>
  );
}
