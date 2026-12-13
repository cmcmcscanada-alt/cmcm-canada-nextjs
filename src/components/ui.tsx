/** Small shared pieces of the admin look: blue (#1B3A6B), white and a little gold. */
import type { ReactNode } from "react";

export const inputCls = "w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1B3A6B] focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/20";
export const btnPrimary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#1B3A6B] px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-[#15305a] disabled:opacity-60";
export const btnOutline = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-center text-sm font-medium text-[#1B3A6B] hover:bg-slate-50";
export const btnDanger = "inline-flex min-h-11 items-center justify-center rounded-lg border border-red-200 bg-white px-3 py-2 text-center text-sm font-medium text-red-700 hover:bg-red-50";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-col items-start justify-between gap-3 sm:mb-6 sm:flex-row sm:gap-4">
      <div className="min-w-0">
        <h1 className="font-serif text-2xl leading-tight text-[#0B1F44] sm:text-3xl">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-slate-600">{subtitle}</p> : null}
      </div>
      {action ? <div className="w-full shrink-0 sm:w-auto">{action}</div> : null}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 ${className}`}>{children}</div>;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-800">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

export function Pill({ children, tone = "grey" }: { children: ReactNode; tone?: "grey" | "green" | "gold" | "blue" | "red" }) {
  const tones = { grey: "bg-slate-100 text-slate-700", green: "bg-emerald-100 text-emerald-800", gold: "bg-amber-100 text-amber-800", blue: "bg-blue-100 text-blue-800", red: "bg-red-100 text-red-800" };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}
