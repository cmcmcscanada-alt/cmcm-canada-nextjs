"use client";
/**
 * The two forms on the Resources page: Share a Testimony and Prayer Request.
 * Both forms submit to the website API and show a thank-you message after the backend accepts them.
 */
import { useRef, useState } from "react";
import { submitResourceForm, type ResourceFormKind } from "@/lib/resourcesConfig";

type Status = "idle" | "sending" | "sent" | "error";

// Shared behaviour: collect the answers, "send" them, and track the state.
function useResourceForm(kind: ResourceFormKind) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const openedAt = useRef(Date.now());

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = new FormData(form);
    const data: Record<string, string | boolean | number> = {};
    raw.forEach((value, key) => {
      data[key] = key === "permission" ? true : String(value);
    });
    data.elapsedMs = Date.now() - openedAt.current;
    if (data.website) return; // the backend silently discards submissions that fill the hidden spam box
    setStatus("sending");
    setError("");
    try {
      await submitResourceForm(kind, data);
      form.reset();
      openedAt.current = Date.now();
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }
  return { status, error, onSubmit, reset: () => setStatus("idle") };
}

function Thanks({ title, text, onAgain, again }: { title: string; text: string; onAgain: () => void; again: string }) {
  return (
    <div className="contact-success" role="status">
      <h3>{title}</h3>
      <p>{text}</p>
      <button type="button" className="btn-small" onClick={onAgain}>{again}</button>
    </div>
  );
}

// The hidden box that people never see; robots tend to fill every box.
function SpamTrap() {
  return (
    <div className="form-trap" aria-hidden="true">
      <label>
        Leave this empty
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function TestimonyForm() {
  const { status, error, onSubmit, reset } = useResourceForm("testimony");
  if (status === "sent") return <Thanks title="Thank you!" text="We have received your testimony. Our team will review it before sharing." onAgain={reset} again="Share another testimony" />;
  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <div className="form-row">
        <label className="form-field">
          <span>Name (optional)</span>
          <input name="name" type="text" maxLength={100} autoComplete="name" />
        </label>
        <label className="form-field">
          <span>Email (optional)</span>
          <input name="email" type="email" maxLength={200} autoComplete="email" />
        </label>
      </div>
      <label className="form-field">
        <span>Your testimony *</span>
        <textarea name="testimony" required minLength={20} maxLength={3000} rows={7} placeholder="Tell us what God has done…" />
      </label>
      <label className="form-check">
        <input name="permission" type="checkbox" />
        <span>You may share my testimony (for example on the website or social media).</span>
      </label>
      <SpamTrap />
      <div aria-live="polite">{status === "error" ? <p className="form-error" role="alert">{error}</p> : null}</div>
      <button type="submit" className="btn-small btn-small-solid form-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Share my testimony"}
      </button>
    </form>
  );
}

export function PrayerForm() {
  const { status, error, onSubmit, reset } = useResourceForm("prayer");
  if (status === "sent") return <Thanks title="We are praying with you" text="Thank you for sharing. Our prayer team will lift your request to God." onAgain={reset} again="Send another request" />;
  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <div className="form-row">
        <label className="form-field">
          <span>Name (optional)</span>
          <input name="name" type="text" maxLength={100} autoComplete="name" />
        </label>
        <label className="form-field">
          <span>Phone or email (optional)</span>
          <input name="contact" type="text" maxLength={200} autoComplete="email" />
        </label>
      </div>
      <label className="form-field">
        <span>How can we pray for you? *</span>
        <textarea name="request" required minLength={5} maxLength={2000} rows={7} />
      </label>
      <SpamTrap />
      <div aria-live="polite">{status === "error" ? <p className="form-error" role="alert">{error}</p> : null}</div>
      <button type="submit" className="btn-small btn-small-solid form-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send prayer request"}
      </button>
    </form>
  );
}
