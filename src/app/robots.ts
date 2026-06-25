import { getSiteUrl } from "@/lib/seo/config";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/*/cart", "/*/account"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
