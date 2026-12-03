import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TORX",
    short_name: "TORX",
    description: "Katalogu i veglave dhe pajisjeve; lexim offline.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#eceae4",
    theme_color: "#1c2438",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
