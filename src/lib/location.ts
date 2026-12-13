/** Formats Vercel's IP geolocation headers as "Toronto, ON" for the login log. */
export function clientLocation(headers: Headers): string {
  const rawCity = headers.get("x-vercel-ip-city")?.trim();
  const region = headers.get("x-vercel-ip-country-region")?.trim();
  let city = rawCity;

  // Vercel percent-encodes non-ASCII city names in this header.
  if (city) {
    try {
      city = decodeURIComponent(city);
    } catch {
      // Keep the original city if the header contains malformed encoding.
    }
  }

  if (city && region) return `${city}, ${region}`;
  return city || region || "Unknown location";
}
