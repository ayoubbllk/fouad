import { isLocale, type Locale } from "@/i18n/config";
import { getPageSeo } from "@/lib/seo/copy";
import { buildPageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import { ReactNode } from "react";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = params.locale as Locale;
  if (!isLocale(locale)) return {};
  const seo = getPageSeo(locale, "cart");
  return buildPageMetadata({
    locale,
    path: "/cart",
    title: seo.title,
    description: seo.description,
    noindex: true,
  });
}

export default function CartLayout({ children }: { children: ReactNode }) {
  return children;
}
