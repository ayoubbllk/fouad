import AppShell from "@/components/layout/AppShell";
import SetHtmlAttributes from "@/components/layout/SetHtmlAttributes";
import JsonLd from "@/components/seo/JsonLd";
import { LocaleProvider } from "@/context/LocaleContext";
import { isLocale, localeDirection, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Noto_Sans_Arabic, Space_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import { ReactNode } from "react";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600"],
  display: "swap",
  fallback: ["system-ui", "Segoe UI", "sans-serif"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic",
  weight: ["400", "500", "600", "700"],
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"],
  display: "swap",
  fallback: ["monospace"],
});

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = params.locale as Locale;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/",
    title: dict.meta.title,
    description: dict.meta.description,
  });
}

export function generateStaticParams() {
  return [{ locale: "ar" }, { locale: "fr" }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { locale: string };
}) {
  const locale = params.locale;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const isRtl = localeDirection(locale) === "rtl";

  return (
    <div
      lang={locale}
      dir={localeDirection(locale)}
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${notoArabic.variable} ${isRtl ? "font-arabic" : ""}`}
    >
      <JsonLd data={[organizationJsonLd(), websiteJsonLd(locale)]} />
      <SetHtmlAttributes locale={locale} />
      <LocaleProvider locale={locale} dict={dict}>
        <AppShell>{children}</AppShell>
      </LocaleProvider>
    </div>
  );
}
