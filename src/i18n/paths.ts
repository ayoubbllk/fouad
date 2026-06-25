import { Locale, defaultLocale } from "./config";

export function stripLocale(pathname: string): string {
  const stripped = pathname.replace(/^\/(fr|ar)(?=\/|$)/, "");
  return stripped === "" ? "/" : stripped;
}

export function getLocaleFromPath(pathname: string): Locale {
  const match = pathname.match(/^\/(fr|ar)(?=\/|$)/);
  return (match?.[1] as Locale) ?? defaultLocale;
}

export function localizeHref(href: string, locale: Locale): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  if (/^\/(fr|ar)(\/|$)/.test(href)) return href;

  const [path, query] = href.split("?");
  const localized = path === "/" ? `/${locale}` : `/${locale}${path}`;
  return query ? `${localized}?${query}` : localized;
}

export function switchLocalePath(pathname: string, newLocale: Locale): string {
  const path = stripLocale(pathname);
  return path === "/" ? `/${newLocale}` : `/${newLocale}${path}`;
}
