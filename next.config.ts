import type { NextConfig } from "next";

/** Only the studio's own object storage is allowed through the image optimizer.
 *  Uploaded gallery and blog images live there; nothing is hotlinked. */
const publicImageBase = process.env.R2_PUBLIC_URL;

const remotePatterns = publicImageBase
  ? [
      (() => {
        const url = new URL(publicImageBase);
        return {
          protocol: url.protocol.replace(":", "") as "http" | "https",
          hostname: url.hostname,
          pathname: "/**",
        };
      })(),
    ]
  : [];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns,
    // Photography dominates page weight: ship AVIF where supported, WebP otherwise.
    formats: ["image/avif", "image/webp"],
    // Explicit allowlist — unrestricted `q` values are a cost multiplier on encoding.
    qualities: [60, 75],
  },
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
