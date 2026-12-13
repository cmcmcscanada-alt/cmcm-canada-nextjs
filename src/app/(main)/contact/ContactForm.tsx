"use client";
/**
 * The Contact form. It sends the message to /api/contact, where it is saved and shown in the admin
 * under Messages. Two quiet spam traps are built in: a hidden box that people never see (and so never
 * fill in), and a timer that tells the server how long the form was open.
 */
import { useRef, useState } from "react";

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm({ branches }: { branches: string[] }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const openedAt = useRef(Date.now());

  async function onSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          phone: data.get("phone"),
          branch: data.get("branch"),
          message: data.get("message"),
          website: data.get("website"), // the hidden spam trap
          elapsedMs: Date.now() - openedAt.current,
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error ?? "Something went wrong. Please try again.");
      form.reset();
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="contact-success" role="status">
        <h3>Thank you!</h3>
        <p>Your message has been sent. Someone from the church will get back to you soon.</p>
        <button type="button" className="btn-small" onClick={() => { openedAt.current = Date.now(); setStatus("idle"); }}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate={false}>
      <div className="form-row">
        <label className="form-field">
          <span>Full name *</span>
          <input name="name" type="text" required maxLength={100} autoComplete="name" />
        </label>
        <label className="form-field">
          <span>Email *</span>
          <input name="email" type="email" required maxLength={200} autoComplete="email" />
        </label>
      </div>
      <div className="form-row">
        <label className="form-field">
          <span>Phone (optional)</span>
          <input name="phone" type="tel" maxLength={40} autoComplete="tel" />
        </label>
        <label className="form-field">
          <span>What is this for?</span>
          <select name="branch" defaultValue="General enquiry">
            <option>General enquiry</option>
            <option>Community Service</option>
          </select>
        </label>
      </div>
      <label className="form-field">
        <span>Message *</span>
        <textarea name="message" required minLength={10} maxLength={3000} rows={6} />
      </label>

      {/* The spam trap: hidden from people, but robots tend to fill every box. */}
      <div className="form-trap" aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div aria-live="polite">{status === "error" ? <p className="form-error" role="alert">{error}</p> : null}</div>
      <button type="submit" className="btn-small btn-small-solid form-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
