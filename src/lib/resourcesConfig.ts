/**
 * Settings for the Resources page (/resources). Everything you may want to change later is here.
 */

// Links to the app in the stores. "#" is a placeholder: the button then shows "Coming soon" and does not
// open anything. Replace each one with the real link when the app is published, for example
//   ios: "https://apps.apple.com/app/id1234567890"
//   android: "https://play.google.com/store/apps/details?id=com.example.app"
export const APP_LINKS = { ios: "#", android: "#" };

// The KING TV YouTube channel for CMCM Canada.
export const KING_TV_NAME = "KING TV";
export const KING_TV_URL = "https://www.youtube.com/@cmcmcanadakingsassembly8558/streams";

export const isPlaceholderLink = (url: string) => !url || url === "#";

export type ResourceFormKind = "testimony" | "prayer";

export async function submitResourceForm(kind: ResourceFormKind, data: Record<string, string | boolean | number>): Promise<void> {
  const endpoint = kind === "prayer" ? "/api/prayer-requests" : "/api/testimonies";
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await response.json().catch(() => null) as { error?: string } | null;
  if (!response.ok) throw new Error(result?.error ?? "We couldn't send your message right now. Please try again.");
}
