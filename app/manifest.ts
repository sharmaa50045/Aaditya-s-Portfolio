import type { MetadataRoute } from "next";
import { defaultContent, siteUrl } from "@/lib/default-content";

/** PWA manifest → served at /manifest.webmanifest. "Add to Home Screen" opens standalone like an app. */
export default function manifest(): MetadataRoute.Manifest {
  const site = { ...defaultContent.profile, description: defaultContent.seo.description };
  return {
    name: `${site.name} — ${site.title}`,
    short_name: "Aaditya",
    description: site.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#140E0B",
    theme_color: "#140E0B",
    categories: ["portfolio", "developer"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
