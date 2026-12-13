/** A "Delete" button with an "Are you sure?" check, for the bottom of an edit page. */
import { ConfirmButton } from "@/components/ConfirmButton";
import { btnDanger } from "@/components/ui";

export function DeleteForm({ action, id, message, label }: { action: (formData: FormData) => Promise<void>; id: string; message: string; label: string }) {
  return (
    <form action={action} className="mt-10 border-t border-slate-200 pt-6">
      <input type="hidden" name="id" value={id} />
      <p className="mb-2 text-sm text-slate-600">Delete this permanently. This can't be undone.</p>
      <ConfirmButton message={message} className={btnDanger}>{label}</ConfirmButton>
    </form>
  );
}
