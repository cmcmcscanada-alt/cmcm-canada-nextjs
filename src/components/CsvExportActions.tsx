"use client";

import { useState, type FormEvent } from "react";

/** Download the filtered CSV and prepare an email draft for manually attaching it. */
export function CsvExportActions({ href, filename, subject }: { href: string; filename: string; subject: string }) {
  const [recipient, setRecipient] = useState("");

  function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const download = document.createElement("a");
    download.href = href;
    download.download = filename;
    download.click();
    const body = `Please find the exported ${filename} file attached.\n\nRemember to attach the downloaded CSV before sending.`;
    window.location.href = `mailto:${encodeURIComponent(recipient.trim())}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={href} className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#1B3A6B] hover:bg-slate-50" download>
        Export CSV
      </a>
      <form onSubmit={prepareEmail} className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor={`${filename}-recipient`}>Email CSV to</label>
        <input
          id={`${filename}-recipient`}
          type="email"
          required
          value={recipient}
          onChange={(event) => setRecipient(event.target.value)}
          placeholder="Email recipient"
          className="min-h-10 w-40 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500"
        />
        <button type="submit" className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#1B3A6B] hover:bg-slate-50">
          Prepare email
        </button>
      </form>
    </div>
  );
}
