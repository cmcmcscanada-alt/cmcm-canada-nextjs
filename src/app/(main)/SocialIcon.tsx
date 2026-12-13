/** Small inline social icons; the accessible link text is supplied by the caller. */
export function SocialIcon({ name }: { name: string }) {
  const platform = name.toLowerCase();

  if (platform.includes("facebook")) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z" fill="currentColor" /></svg>;
  }

  if (platform.includes("instagram")) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.8" cy="6.5" r="1.2" fill="currentColor" /></svg>;
  }

  if (platform.includes("youtube")) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.1a3 3 0 0 0-2.1-2.2C19 4.4 12 4.4 12 4.4s-7 0-8.9.5A3 3 0 0 0 1 7.1 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.9 3 3 0 0 0 2.1 2.2c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.2 31 31 0 0 0 .5-4.9 31 31 0 0 0-.5-4.9ZM9.8 15.5v-7l6.1 3.5-6.1 3.5Z" fill="currentColor" /></svg>;
  }

  if (platform.includes("tiktok")) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.6 8.1a7 7 0 0 1-4.3-1.5v8.1a5.8 5.8 0 1 1-5-5.7v3.2a2.7 2.7 0 1 0 1.9 2.6V2h3.1c.2 2.1 1.7 3.8 4.3 4.1v2Z" fill="currentColor" /></svg>;
  }

  if (platform === "x" || platform.includes("twitter")) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.9 5.8 22H2.6l7.3-8.4L1.8 2h6.4l4.5 6.7L18.9 2Zm-1.1 17.8h1.7L7.3 4.1H5.5l12.3 15.7Z" fill="currentColor" /></svg>;
  }

  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.6 13.4a1 1 0 0 0 1.4 0l4.5-4.5a3.5 3.5 0 0 0-5-5l-2.6 2.6a1 1 0 0 0 1.4 1.4l2.6-2.6a1.5 1.5 0 0 1 2.2 2.2l-4.5 4.5a1 1 0 0 0 0 1.4Zm2.8-2.8a1 1 0 0 0-1.4 0l-4.5 4.5a1.5 1.5 0 0 1-2.2-2.2l2.6-2.6a1 1 0 1 0-1.4-1.4l-2.6 2.6a3.5 3.5 0 0 0 5 5l4.5-4.5a1 1 0 0 0 0-1.4Z" fill="currentColor" /></svg>;
}
