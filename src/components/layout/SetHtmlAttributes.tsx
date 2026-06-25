"use client";

import { localeDirection, localeHtmlLang, type Locale } from "@/i18n/config";
import { useLayoutEffect } from "react";

export default function SetHtmlAttributes({ locale }: { locale: Locale }) {
  useLayoutEffect(() => {
    const dir = localeDirection(locale);
    const lang = localeHtmlLang(locale);
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.body.dir = dir;
    document.body.classList.toggle("font-arabic", locale === "ar");
  }, [locale]);

  return null;
}
