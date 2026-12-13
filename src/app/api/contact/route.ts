/**
 * POST /api/contact: a message from the website's Contact form.
 * Body: { name, email, phone?, branch?, message, website?, elapsedMs? }.
 * Spam protection: a hidden "website" box that real visitors never fill in, a check that the form was
 * open for at least two seconds, and a limit of 3 messages per visitor per 10 minutes.
 * Messages are saved in the database and read in the admin under Messages.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { ContactMessage } from "@/lib/models/ContactMessage";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(200),
  phone: z.string().trim().max(40).optional(),
  branch: z.string().trim().max(120).optional(),
  message: z.string().trim().min(10, "Please write a little more in your message.").max(3000, "Your message is too long (3000 characters at most)."),
  website: z.string().optional(), // the hidden spam trap
  elapsedMs: z.number().optional(), // how long the form was open
});

export async function POST(request: Request) {
  if (!rateLimit(`contact:${clientIp(request.headers)}`, 3, 10 * 60_000)) {
    return NextResponse.json({ error: "You have sent several messages already. Please try again in a few minutes." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form." }, { status: 400 });
  const d = parsed.data;

  // A robot filled the hidden box, or sent the form faster than a person can type: pretend it worked.
  if (d.website || (typeof d.elapsedMs === "number" && d.elapsedMs < 2000)) return NextResponse.json({ ok: true }, { status: 201 });

  try {
    await connectDb();
    await ContactMessage.create({ name: d.name, email: d.email, phone: d.phone || undefined, branch: d.branch || undefined, message: d.message });
  } catch {
    return NextResponse.json({ error: "We couldn't send your message right now. Please try again later, or contact a branch directly." }, { status: 503 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
