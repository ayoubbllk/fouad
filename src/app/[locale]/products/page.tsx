import ProductsPageClient from "@/components/product/ProductsPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { getCategoryLabel } from "@/data/localized";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getPageSeo } from "@/lib/seo/copy";
import { itemListJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getAllProducts } from "@/server/services/products.service";
import { products as staticProducts } from "@/data/products";
import { getLocalizedProduct } from "@/data/localized";
import type { Metadata } from "next";

interface ProductsPageProps {
  params: { locale: string };
  searchParams: { category?: string };
}

export async function generateMetadata({
  params,
  searchParams,
}: ProductsPageProps): Promise<Metadata> {
  const locale = params.locale as Locale;
  if (!isLocale(locale)) return {};

  const seo = getPageSeo(locale, "products");
  let title = seo.title;
  let description = seo.description;
  let path = "/products";

  const category = searchParams.category;
  if (category && category !== "all") {
    const dict = await getDictionary(locale);
    const catLabel = getCategoryLabel(category, dict);
    path = `/products?category=${category}`;
    title =
      locale === "ar"
        ? `${catLabel} — شراء أونلاين | هاي تك`
        : `${catLabel} — Acheter en Ligne | Hi Tech`;
    description =
      locale === "ar"
        ? `تصفح ${catLabel} بأسعار تنافسية. طلب مباشر، مخزون فوري، دعم فني متخصص.`
        : `Parcourez nos ${catLabel.toLowerCase()} à prix compétitifs. Commande directe, stock en temps réel, support expert.`;
  }

  return buildPageMetadata({ locale, path, title, description });
}

async function loadProducts(locale: Locale) {
  try {
    const products = await getAllProducts(locale);
    if (products.length > 0) return products;
  } catch {
    /* fallback */
  }
  return staticProducts.map((p) => getLocalizedProduct(p, locale));
}

export default async function ProductsPage({
  params,
  searchParams,
}: ProductsPageProps) {
  const locale = params.locale as Locale;
  const products = await loadProducts(locale);
  const listName = getPageSeo(locale, "products").title;

  const category = searchParams.category;
  const filtered =
    category && category !== "all"
      ? products.filter((p) => p.category === category)
      : products;

  return (
    <>
      <JsonLd data={itemListJsonLd(locale, filtered, listName)} />
      <ProductsPageClient />
    </>
  );
}
