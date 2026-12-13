"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/** A submit button that asks for confirmation in an accessible modal first. */
export function ConfirmButton({ message, className, children }: { message: string; className?: string; children: ReactNode }) {
  const [pending, setPending] = useState<{ form: HTMLFormElement; trigger: HTMLButtonElement } | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const messageId = useId();

  const close = () => {
    if (!pending) return;
    const trigger = pending.trigger;
    setPending(null);
    window.requestAnimationFrame(() => trigger.focus());
  };

  useEffect(() => {
    if (!pending) return;
    cancelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const trigger = pending.trigger;
        setPending(null);
        window.requestAnimationFrame(() => trigger.focus());
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pending]);

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={(event) => {
          const form = event.currentTarget.form;
          if (form) setPending({ form, trigger: event.currentTarget });
        }}
      >
        {children}
      </button>
      {pending ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={messageId}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2 id={titleId} className="text-lg font-semibold text-[#0B1F44]">Confirm deletion</h2>
            <p id={messageId} className="mt-2 text-sm leading-6 text-slate-600">{message}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button ref={cancelRef} type="button" onClick={close} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const form = pending.form;
                  setPending(null);
                  form.requestSubmit();
                }}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-red-200 bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
              >
                Delete
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
