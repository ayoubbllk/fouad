import { locales } from "@/i18n/config";
import { absoluteUrl, localePath } from "@/lib/seo/config";
import { resolveAllProductIds } from "@/lib/seo/resolve-product";
import { blogArticles } from "@/data/blog";
import { getAllArticles } from "@/server/services/blog.service";
import type { MetadataRoute } from "next";

const STATIC_PAGES = [
  "",
  "/products",
  "/categories",
  "/services",
  "/about",
  "/contact",
  "/blog",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const page of STATIC_PAGES) {
      entries.push({
        url: absoluteUrl(localePath(locale, page || "/")),
        lastModified: now,
        changeFrequency: page === "" ? "daily" : "weekly",
        priority: page === "" ? 1 : page === "/products" ? 0.9 : 0.7,
      });
    }
  }

  const productIds = await resolveAllProductIds();
  for (const locale of locales) {
    for (const id of productIds) {
      entries.push({
        url: absoluteUrl(localePath(locale, `/products/${id}`)),
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.85,
      });
    }
  }

  let slugs = blogArticles.map((a) => a.slug);
  try {
    const articles = await getAllArticles("fr");
    if (articles.length > 0) slugs = articles.map((a) => a.slug);
  } catch {
    /* static fallback */
  }

  for (const locale of locales) {
    for (const slug of slugs) {
      entries.push({
        url: absoluteUrl(localePath(locale, `/blog/${slug}`)),
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
