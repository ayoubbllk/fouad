import { locales, type Locale } from "@/i18n/config";
import { absoluteUrl, getSiteUrl, localePath, SITE_NAME } from "@/lib/seo/config";
import type { Metadata } from "next";

interface PageMetadataInput {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  image?: string;
  noindex?: boolean;
  type?: "website" | "article";
  publishedTime?: string;
}

export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  image,
  noindex = false,
  type = "website",
  publishedTime,
}: PageMetadataInput): Metadata {
  const canonicalPath = localePath(locale, path);
  const canonical = absoluteUrl(canonicalPath);
  const ogImage = image ? absoluteUrl(image) : absoluteUrl("/favicon.ico");

  const languages: Record<string, string> = {};
  for (const loc of locales) {
    languages[loc] = absoluteUrl(localePath(loc, path));
  }
  languages["x-default"] = absoluteUrl(localePath("ar", path));

  return {
    metadataBase: new URL(getSiteUrl()),
    title,
    description,
    alternates: {
      canonical,
      languages,
    },
    robots: noindex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type,
      locale: locale === "ar" ? "ar_DZ" : "fr_DZ",
      alternateLocale: locale === "ar" ? ["fr_DZ"] : ["ar_DZ"],
      url: canonical,
      siteName: SITE_NAME,
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
