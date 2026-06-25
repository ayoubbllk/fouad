import type { Locale } from "@/i18n/config";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/product";
import { absoluteUrl, localePath, ORG, SITE_NAME, getSiteUrl } from "./config";

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: ORG.name,
    legalName: ORG.legalName,
    url: getSiteUrl(),
    email: ORG.email,
    telephone: ORG.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: ORG.address.street,
      addressLocality: ORG.address.city,
      postalCode: ORG.address.postalCode,
      addressCountry: ORG.address.country,
    },
    ...(ORG.sameAs.length > 0 ? { sameAs: ORG.sameAs } : {}),
  };
}

export function websiteJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: absoluteUrl(`/${locale}`),
    inLanguage: locale === "ar" ? "ar-DZ" : "fr-DZ",
    publisher: { "@type": "Organization", name: ORG.name },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl(localePath(locale, "/products"))}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(
  locale: Locale,
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(localePath(locale, item.path)),
    })),
  };
}

export function productJsonLd(
  product: Product,
  locale: Locale,
  categoryLabel: string,
  reviewSummary?: { averageRating: number; totalCount: number }
) {
  const url = absoluteUrl(localePath(locale, `/products/${product.id}`));

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((img) => absoluteUrl(img)),
    sku: product.id,
    brand: { "@type": "Brand", name: SITE_NAME },
    category: categoryLabel,
    url,
    ...(reviewSummary && reviewSummary.totalCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: reviewSummary.averageRating,
            reviewCount: reviewSummary.totalCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "DZD",
      price: product.price,
      availability: product.stock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: ORG.name },
      priceValidUntil: new Date(
        Date.now() + 90 * 24 * 60 * 60 * 1000
      ).toISOString().split("T")[0],
    },
    ...(product.specs
      ? {
          additionalProperty: Object.entries(product.specs)
            .filter(([, v]) => v)
            .map(([key, value]) => ({
              "@type": "PropertyValue",
              name: key,
              value,
            })),
        }
      : {}),
  };
}

export function articleJsonLd(
  article: {
    title: string;
    excerpt: string;
    image: string;
    date: string;
    slug: string;
  },
  locale: Locale
) {
  const url = absoluteUrl(localePath(locale, `/blog/${article.slug}`));
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    image: absoluteUrl(article.image),
    datePublished: article.date,
    dateModified: article.date,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: absoluteUrl("/favicon.ico") },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    inLanguage: locale === "ar" ? "ar-DZ" : "fr-DZ",
  };
}

export function itemListJsonLd(
  locale: Locale,
  products: Product[],
  listName: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: listName,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 20).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absoluteUrl(localePath(locale, `/products/${p.id}`)),
      name: p.name,
      image: p.images[0] ? absoluteUrl(p.images[0]) : undefined,
      offers: {
        "@type": "Offer",
        price: p.price,
        priceCurrency: "DZD",
        priceFormatted: formatPrice(p.price, locale),
      },
    })),
  };
}
