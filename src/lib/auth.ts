/**
 * Admin login. After a correct password a signed token (JWT) is stored in an httpOnly cookie,
 * so page scripts can't read it. Every admin page and every admin action calls requireAdmin().
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify, SignJWT } from "jose";
import { connectDb } from "@/lib/db";
import { env } from "@/lib/env";
import { AdminUser } from "@/lib/models/AdminUser";

const COOKIE = "cmcm_session";
const DAYS = 7;
const secretKey = () => new TextEncoder().encode(env.authSecret);

export type Session = { id: string; email: string; role: string };

// Starts a login session (call after the password was checked).
export async function createSession(user: Session) {
  const token = await new SignJWT({ email: user.email, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${DAYS}d`)
    .sign(secretKey());
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DAYS * 24 * 3600 });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

// The logged-in admin, or null.
export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    return { id: String(payload.sub), email: String(payload.email), role: String(payload.role) };
  } catch {
    return null; // expired or tampered with
  }
}

// Use at the top of every admin page and action: sends visitors to the login page unless
// they are a logged-in admin whose account still exists.
export async function requireAdmin(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  await connectDb();
  if (!(await AdminUser.exists({ _id: session.id }))) redirect("/login");
  return session;
}
