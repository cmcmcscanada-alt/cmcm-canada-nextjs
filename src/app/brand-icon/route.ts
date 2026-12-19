import { brandSeason } from "@/lib/seasonal-brand";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const filename = brandSeason() === "christmas" ? "cmcm-christmas-icon.png" : "cmcm-icon.png";
  return new Response(null, {
    status: 307,
    headers: { Location: new URL(`/${filename}`, request.url).toString(), "Cache-Control": "no-store" },
  });
}
