import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

import type { Locale } from "@/i18n/config";

export function formatPrice(price: number, locale: Locale = "ar"): string {
  const localeTag = locale === "ar" ? "ar-DZ" : "fr-DZ";
  return new Intl.NumberFormat(localeTag, {
    style: "currency",
    currency: "DZD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}
