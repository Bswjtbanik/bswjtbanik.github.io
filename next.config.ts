import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages (user site → served from the domain root, so no basePath).
 * Images are pre-optimised at build time by our own pipeline (Phase 6); next/image's
 * on-demand optimiser is unavailable in static exports.
 */
const preview = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_CONTENT_PREVIEW === "1";

const nextConfig: NextConfig = {
  output: "export",
  /**
   * Design-exploration routes use `*.preview.tsx` and are compiled only in dev / preview builds,
   * so neither their pages nor their JS chunks (with unverified content) reach production.
   */
  pageExtensions: preview ? ["preview.tsx", "tsx", "ts"] : ["tsx", "ts"],
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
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
