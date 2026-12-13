import type { NextConfig } from "next";

// Cache Components (the scaffold's default) makes every page that reads cookies or the
// database need extra wrapping. This is an all-dynamic admin panel, so it is switched off.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
