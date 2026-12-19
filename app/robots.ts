import type { MetadataRoute } from "next";
import { defaultContent, siteUrl } from "@/lib/default-content";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] }], sitemap: `${siteUrl}/sitemap.xml` };
}
