/**
 * Shows a piece of plain text with its web addresses and email addresses turned into real links.
 *   https://example.com/page   www.example.com   name@example.com
 * Anything else stays plain text, line breaks are kept by the page's styles, and only http(s) and mailto
 * links can be made. A full stop, comma or bracket at the very end of an address is not part of the link.
 */
import type { ReactNode } from "react";

// A web address (starting http://, https:// or www.) or an email address.
const LINK_PATTERN = /((?:https?:\/\/|www\.)[^\s<>"']+)|([A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,})/g;
const TRAILING = /[.,;:!?)\]}]$/;

export function Linkified({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const m of text.matchAll(LINK_PATTERN)) {
    const start = m.index ?? 0;
    let shown = m[0];
    let trailing = "";
    // Punctuation at the end ("see www.site.com.") belongs to the sentence, not the link.
    while (TRAILING.test(shown)) {
      trailing = shown.slice(-1) + trailing;
      shown = shown.slice(0, -1);
    }
    if (start > last) parts.push(text.slice(last, start));
    const href = m[2] ? `mailto:${shown}` : shown.startsWith("www.") ? `https://${shown}` : shown;
    parts.push(
      <a key={n++} href={href} target={m[2] ? undefined : "_blank"} rel="noopener noreferrer nofollow ugc">
        {shown}
      </a>,
    );
    if (trailing) parts.push(trailing);
    last = start + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}
