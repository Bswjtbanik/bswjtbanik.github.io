import createMDX from "@next/mdx";
import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages (user site → served from the domain root, so no basePath).
 * Images are local and pre-sized; next/image's on-demand optimiser is unavailable in static exports.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  pageExtensions: ["ts", "tsx"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
