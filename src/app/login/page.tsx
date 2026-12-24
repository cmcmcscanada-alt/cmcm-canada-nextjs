import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <main className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <h1 className="font-serif text-2xl text-[#0B1F44]">CMCM Admin</h1>
        <p className="mb-6 mt-1 text-sm text-slate-600">Sign in to manage the church app.</p>
        <LoginForm />
        <Link href="/" className="mt-4 flex min-h-11 w-full items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-[#1B3A6B] hover:bg-slate-50">
          Back to homepage
        </Link>
        <p className="mt-6 text-center text-sm">
          <Link href="/policy" className="text-[#1B3A6B] underline underline-offset-2">Privacy policy</Link>
        </p>
      </div>
    </main>
  );
}
