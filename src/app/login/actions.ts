"use server";
/** Checks the email and password and starts a session. */
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { createSession, destroySession } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { AdminUser } from "@/lib/models/AdminUser";
import { LoginLog, type LoginReason } from "@/lib/models/LoginLog";
import { clientLocation } from "@/lib/location";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export type LoginState = { error?: string } | undefined;

// A hash to compare against when the email is unknown, so the answer takes the same time
// either way and doesn't reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

// Writes one line to the login log. A problem with the log must never stop someone signing in.
async function record(email: string, success: boolean, location: string, userAgent: string, reason?: LoginReason) {
  try {
    await connectDb();
    await LoginLog.create({ email: email.slice(0, 200), success, reason, location, userAgent: userAgent.slice(0, 300) });
  } catch {
    /* ignore */
  }
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  // At most 8 attempts per 15 minutes for each IP and email together.
  const requestHeaders = await headers();
  const ip = clientIp(requestHeaders);
  const location = clientLocation(requestHeaders);
  const userAgent = requestHeaders.get("user-agent") ?? "";
  if (!rateLimit(`login:${ip}:${email}`, 8, 15 * 60_000)) {
    await record(email, false, location, userAgent, "rate-limited");
    return { error: "Too many attempts. Please wait a few minutes and try again." };
  }

  await connectDb();
  const user = await AdminUser.findOne({ email }).lean();
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    await record(email, false, location, userAgent, user ? "wrong-password" : "unknown-email");
    return { error: "Wrong email or password." };
  }

  await record(email, true, location, userAgent);
  await createSession({ id: user._id.toString(), email: user.email, role: user.role });
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
