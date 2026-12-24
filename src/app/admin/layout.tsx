import Link from "next/link";
import { logout } from "@/app/login/actions";
import { requireAdmin } from "@/lib/auth";
import { AdminNavigation } from "@/components/AdminNavigation";
import { ADMIN_NAV } from "@/lib/adminNavigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CMCM Admin",
  robots: { index: false, follow: false },
};

// Everything under /admin needs a login: requireAdmin() sends visitors to /login otherwise.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-[#1B3A6B] text-white md:sticky md:top-0 md:flex md:h-screen md:min-h-0 md:w-60 md:shrink-0 md:flex-col md:overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-4 py-2 md:hidden">
          <div className="font-serif text-lg">CMCM Admin</div>
          <AdminNavigation />
        </div>
        <div className="hidden px-5 py-4 md:block">
          <div className="font-serif text-lg">CMCM Admin</div>
        </div>
        <nav aria-label="Admin navigation" className="hidden flex-1 space-y-1 px-3 md:block">
          {ADMIN_NAV.map((item) => (
            <Link key={item.href} href={item.href} className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-blue-50 hover:bg-white/10">
              {item.label}
            </Link>
          ))}
        </nav>
        <form action={logout} className="hidden px-3 pb-4 md:mt-auto md:block">
          <button type="submit" className="min-h-11 w-full rounded-lg px-3 text-left text-sm text-blue-200 hover:bg-white/10">Sign out</button>
        </form>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6 md:p-8">
        <div className="mx-auto w-full max-w-4xl">{children}</div>
      </main>
    </div>
  );
}
