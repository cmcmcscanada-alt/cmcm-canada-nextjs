import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CMCM Canada",
  description: "Christ Miracle Church Mission Canada",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
