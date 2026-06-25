import type { Locale } from "@/i18n/config";

export const SITE_NAME = "Hi Tech & Accessories";
export const SITE_NAME_SHORT = "Hi Tech";

const PRODUCTION_URL = "https://hitech-accessories.dz";

export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  if (process.env.NODE_ENV === "production") {
    return PRODUCTION_URL;
  }
  return "http://localhost:3000";
}

export const ORG = {
  name: SITE_NAME,
  legalName: "Hi Tech & Accessories",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@hitech-accessories.dz",
  phone: process.env.NEXT_PUBLIC_PHONE ?? "+213 555 12 34 56",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "213555123456",
  address: {
    street: "Zone industrielle, Hussein Dey",
    city: "Alger",
    postalCode: "16000",
    country: "DZ",
  },
  sameAs: [] as string[],
};

export const DEFAULT_OG_IMAGE = "/uploads/og-default.jpg";

export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

export function absoluteUrl(path: string): string {
  const base = getSiteUrl();
  return path.startsWith("http") ? path : `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
