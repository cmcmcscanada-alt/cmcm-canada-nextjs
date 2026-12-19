import type { Metadata } from "next";
import { SeasonalBranding } from "@/components/SeasonalBranding";
import { brandSeasonScript } from "@/lib/seasonal-brand";
import "./globals.css";

export const metadata: Metadata = {
  title: "CMCM Canada",
  description: "Christ Miracle Church Mission Canada",
  icons: { icon: { url: "/brand-icon", type: "image/png", sizes: "96x96" } },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: brandSeasonScript }} /></head>
      <body className="min-h-screen antialiased"><SeasonalBranding />{children}</body>
    </html>
  );
}
