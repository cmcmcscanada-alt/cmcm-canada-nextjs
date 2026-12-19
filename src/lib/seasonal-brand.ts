// The church changes its branding at midnight in Toronto each December.
export const BRAND_TIME_ZONE = "America/Toronto";

export function brandSeason(now = new Date()): "christmas" | "standard" {
  const month = new Intl.DateTimeFormat("en-US", { timeZone: BRAND_TIME_ZONE, month: "numeric" }).format(now);
  return month === "12" ? "christmas" : "standard";
}

// Set the season before the page paints, including on statically rendered pages.
export const brandSeasonScript = `document.documentElement.dataset.brandSeason = new Intl.DateTimeFormat("en-US", { timeZone: ${JSON.stringify(BRAND_TIME_ZONE)}, month: "numeric" }).format(new Date()) === "12" ? "christmas" : "standard";`;
