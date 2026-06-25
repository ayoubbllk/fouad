import ProductPageContent from "@/components/product/ProductPageContent";
import JsonLd from "@/components/seo/JsonLd";
import { getCategoryLabel } from "@/data/localized";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import {
  buildProductDescription,
  buildProductTitle,
} from "@/lib/seo/copy";
import {
  breadcrumbJsonLd,
  productJsonLd,
} from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { resolveAllProductIds, resolveProduct } from "@/lib/seo/resolve-product";
import { formatPrice } from "@/lib/utils";
import { getApprovedReviewsForProduct } from "@/server/services/reviews.service";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
interface ProductPageProps {
  params: { locale: string; id: string };
}

export async function generateStaticParams() {
  const ids = await resolveAllProductIds();
  return locales.flatMap((locale) => ids.map((id) => ({ locale, id })));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const locale = params.locale as Locale;
  if (!isLocale(locale)) return {};

  const product = await resolveProduct(params.id, locale);
  if (!product) return { title: "Produit introuvable" };

  const priceLabel = formatPrice(product.price, locale);
  const title = buildProductTitle(product.name, priceLabel, locale);
  const description = buildProductDescription(
    product.description,
    locale,
    product.stock
  );

  return buildPageMetadata({
    locale,
    path: `/products/${product.id}`,
    title,
    description,
    image: product.images[0],
  });
}

export default async function ProductPage({ params }: ProductPageProps) {
  const locale = params.locale as Locale;
  if (!isLocale(locale)) notFound();

  const product = await resolveProduct(params.id, locale);
  if (!product) notFound();

  const dict = await getDictionary(locale);
  const categoryLabel = getCategoryLabel(product.category, dict);
  const reviewSummary = await getApprovedReviewsForProduct(product.id);

  const breadcrumbs = breadcrumbJsonLd(locale, [    { name: dict.productDetail.breadcrumbHome, path: "/" },
    { name: dict.productDetail.breadcrumbCatalog, path: "/products" },
    { name: categoryLabel, path: `/products?category=${product.category}` },
    { name: product.name, path: `/products/${product.id}` },
  ]);

  return (
    <>
      <JsonLd
        data={[
          productJsonLd(product, locale, categoryLabel, reviewSummary),
          breadcrumbs,
        ]}
      />
      <ProductPageContent product={product} reviewSummary={reviewSummary} />    </>
  );
}
