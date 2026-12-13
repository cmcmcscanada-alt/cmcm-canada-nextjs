/**
 * A very small "too many requests" guard: at most `limit` calls per key (for example an IP
 * address) in each `windowMs` window. It lives in the server's memory, so it resets when the
 * server restarts and isn't shared between servers. It slows down guessing and spam; it is
 * not a full defence.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    // Tidy up old entries now and then so the map can't grow forever.
    if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

// The caller's IP address, from the headers a hosting platform adds.
export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0].trim() || headers.get("x-real-ip") || "unknown";
}
