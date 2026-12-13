"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { logout } from "@/app/login/actions";
import { ADMIN_NAV } from "@/lib/adminNavigation";

export function AdminNavigation() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Open navigation"
        aria-expanded={open}
        aria-controls={open ? "mobile-admin-navigation" : undefined}
        onClick={() => setOpen(true)}
        className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-blue-50 hover:bg-white/10 md:hidden"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
          <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button type="button" aria-label="Close navigation" onClick={() => setOpen(false)} className="admin-nav-backdrop absolute inset-0 h-full w-full bg-slate-950/55" />
          <aside id="mobile-admin-navigation" role="dialog" aria-modal="true" aria-labelledby="mobile-admin-navigation-title" className="admin-nav-drawer absolute inset-y-0 left-0 flex w-[88vw] max-w-xs flex-col bg-[#1B3A6B] text-white shadow-2xl">
            <div className="flex min-h-16 items-center justify-between border-b border-white/15 px-5">
              <h2 id="mobile-admin-navigation-title" className="font-serif text-lg">CMCM Admin</h2>
              <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Close navigation" className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-blue-50 hover:bg-white/10">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                  <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
              {ADMIN_NAV.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-lg px-3 text-sm text-blue-50 hover:bg-white/10">
                  {item.label}
                </Link>
              ))}
            </nav>
            <form action={logout} className="mt-auto border-t border-white/15 px-3 py-4">
              <button type="submit" className="min-h-11 w-full rounded-lg px-3 text-left text-sm text-blue-200 hover:bg-white/10">Sign out</button>
            </form>
          </aside>
        </div>
      ) : null}
    </>
  );
}
