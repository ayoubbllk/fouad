"use client";

import { locales, type Locale } from "@/i18n/config";
import { switchLocalePath } from "@/i18n/paths";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useT } from "@/context/LocaleContext";

const labels: Record<Locale, string> = {
  fr: "FR",
  ar: "ع",
};

export default function LanguageSwitcher({ className }: { className?: string }) {
  const pathname = usePathname();
  const dict = useT();

  return (
    <div
      className={cn("flex items-center gap-1 bg-paper border border-line rounded-full p-0.5", className)}
      role="group"
      aria-label={dict.language.switch}
    >
      {locales.map((locale) => {
        const active = pathname.startsWith(`/${locale}`);
        return (
          <a
            key={locale}
            href={switchLocalePath(pathname, locale)}
            className={cn(
              "min-w-[36px] h-8 flex items-center justify-center rounded-full text-xs font-sans font-semibold transition-all duration-200 btn-press",
              active
                ? "bg-accent text-white"
                : "text-muted hover:text-ink hover:bg-accent/10"
            )}
            aria-current={active ? "true" : undefined}
            title={dict.language[locale]}
          >
            {labels[locale]}
          </a>
        );
      })}
    </div>
  );
}
