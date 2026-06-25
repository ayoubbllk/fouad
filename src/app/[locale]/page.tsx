import HomePageClient from "@/components/home/HomePageClient";
import { isLocale, type Locale } from "@/i18n/config";
import { getPageSeo } from "@/lib/seo/copy";
import { buildPageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

interface HomePageProps {
  params: { locale: string };
}

export async function generateMetadata({
  params,
}: HomePageProps): Promise<Metadata> {
  const locale = params.locale as Locale;
  if (!isLocale(locale)) return {};
  const seo = getPageSeo(locale, "home");
  return buildPageMetadata({
    locale,
    path: "/",
    title: seo.title,
    description: seo.description,
  });
}

export default function HomePage() {
  return <HomePageClient />;
}
