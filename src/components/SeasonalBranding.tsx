"use client";

import { useEffect } from "react";
import { brandSeason } from "@/lib/seasonal-brand";

export function SeasonalBranding() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      const season = brandSeason();
      document.documentElement.dataset.brandSeason = season;
      const icon = season === "christmas" ? "/cmcm-christmas-icon.png" : "/cmcm-icon.png";
      document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]').forEach((link) => {
        link.href = icon;
      });
      // Recheck at the next minute boundary while the page remains open.
      clearTimeout(timer);
      timer = setTimeout(refresh, 60_000 - (Date.now() % 60_000) + 50);
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return null;
}
