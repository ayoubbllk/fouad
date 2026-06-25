import ServicesPageContent from "@/components/services/ServicesPageContent";
import { isLocale, type Locale } from "@/i18n/config";
import { getPageSeo } from "@/lib/seo/copy";
import { buildPageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = params.locale as Locale;
  if (!isLocale(locale)) return {};
  const seo = getPageSeo(locale, "services");
  return buildPageMetadata({
    locale,
    path: "/services",
    title: seo.title,
    description: seo.description,
  });
}

export default function ServicesPage() {
  return <ServicesPageContent />;
}
