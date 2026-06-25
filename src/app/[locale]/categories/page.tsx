import CategoriesPageClient from "@/components/product/CategoriesPageClient";
import { isLocale, type Locale } from "@/i18n/config";
import { getPageSeo } from "@/lib/seo/copy";
import { buildPageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

interface CategoriesPageProps {
  params: { locale: string };
}

export async function generateMetadata({
  params,
}: CategoriesPageProps): Promise<Metadata> {
  const locale = params.locale as Locale;
  if (!isLocale(locale)) return {};
  const seo = getPageSeo(locale, "categories");
  return buildPageMetadata({
    locale,
    path: "/categories",
    title: seo.title,
    description: seo.description,
  });
}

export default function CategoriesPage() {
  return <CategoriesPageClient />;
}
