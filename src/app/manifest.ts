import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lenscraft Photography",
    short_name: "Lenscraft",
    description: "Studio fotografi sinematik di Jakarta.",
    start_url: "/",
    display: "standalone",
    background_color: "#0E0D0C",
    theme_color: "#0E0D0C",
    icons: [
      { src: "/brand/lenscraft/web/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/lenscraft/web/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/brand/lenscraft/web/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
