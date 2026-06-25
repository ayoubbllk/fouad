"use client";

import { LocalizedLink, useT } from "@/context/LocaleContext";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import SearchOverlay from "@/components/ui/SearchOverlay";
import { useCartStore } from "@/store/cartStore";
import { cn } from "@/lib/utils";
import { t } from "@/i18n/get-dictionary";
import { Lock, Menu, Search, ShoppingCart } from "lucide-react";
import { usePathname } from "next/navigation";
import { stripLocale } from "@/i18n/paths";
import { useState } from "react";

interface HeaderProps {
  onMenuOpen: () => void;
}

export default function Header({ onMenuOpen }: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const path = stripLocale(pathname);
  const dict = useT();
  const itemCount = useCartStore((s) => s.getItemCount());
  const cartBounce = useCartStore((s) => s.cartBounce);

  const desktopNav = [
    { href: "/products", label: dict.nav.catalog },
    { href: "/services", label: dict.nav.services },
    { href: "/blog", label: dict.nav.blog },
    { href: "/about", label: dict.nav.about },
    { href: "/contact", label: dict.nav.contact },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur-md border-b border-line safe-top">
        {/* Mobile header */}
        <div className="flex md:hidden items-center h-14 px-3 gap-2">
          <button
            onClick={onMenuOpen}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-ink btn-press shrink-0"
            aria-label={dict.nav.menu}
          >
            <Menu className="w-6 h-6" />
          </button>

          <LocalizedLink href="/" className="flex items-center gap-1.5 shrink-0 btn-press">
            <span className="w-7 h-7 rounded-md bg-elevated border border-line flex items-center justify-center">
              <Lock className="w-4 h-4 text-accent" />
            </span>
            <span className="font-display font-bold text-[12px] text-ink leading-tight">
              {dict.common.brandShort}
            </span>
          </LocalizedLink>

          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 flex-1 h-9 bg-card border border-line rounded-full px-3 text-muted text-sm font-sans btn-press hover:border-accent transition-all duration-300"
          >
            <Search className="w-4 h-4 text-muted shrink-0" />
            <span className="truncate">{dict.search.placeholderShort}</span>
          </button>

          <LocalizedLink
            href="/cart"
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center text-ink btn-press shrink-0"
            aria-label={t(dict.cart.cartLabel, { count: itemCount })}
          >
            <ShoppingCart className={cn("w-6 h-6", cartBounce && "animate-bounce")} />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -end-0.5 bg-accent text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </LocalizedLink>
        </div>

        {/* Desktop header */}
        <div className="hidden md:flex items-center h-16 max-w-7xl mx-auto px-6 gap-4 lg:gap-6">
          <LocalizedLink
            href="/"
            className="flex items-center gap-2.5 shrink-0 btn-press hover:opacity-90 transition-opacity duration-300"
          >
            <span className="w-9 h-9 rounded-lg bg-elevated border border-line flex items-center justify-center">
              <Lock className="w-5 h-5 text-accent" />
            </span>
            <span className="font-display font-bold text-sm text-ink tracking-tight whitespace-nowrap">
              {dict.common.brand}
            </span>
          </LocalizedLink>

          <nav className="hidden lg:flex items-center gap-1 shrink-0">
            {desktopNav.map((item) => (
              <LocalizedLink
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3 py-2 text-sm font-sans rounded-full transition-all duration-300 min-h-[44px] flex items-center",
                  path === item.href || path.startsWith(item.href + "/")
                    ? "text-accent bg-accent/15 font-medium"
                    : "text-muted hover:text-ink hover:bg-accent/10"
                )}
              >
                {item.label}
              </LocalizedLink>
            ))}
          </nav>

          <button
            onClick={() => setSearchOpen(true)}
            className="flex-1 flex items-center gap-3 h-12 max-w-xl mx-auto bg-card border border-line rounded-full px-5 text-muted font-sans text-base btn-press hover:border-accent hover:shadow-lift transition-all duration-300"
          >
            <Search className="w-5 h-5 text-muted shrink-0" />
            <span>{dict.search.placeholder}</span>
          </button>

          <LanguageSwitcher />

          <LocalizedLink
            href="/cart"
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center text-ink btn-press shrink-0 hover:bg-accent/10 rounded-full transition-all duration-300"
            aria-label={t(dict.cart.cartLabel, { count: itemCount })}
          >
            <ShoppingCart className={cn("w-6 h-6", cartBounce && "animate-bounce")} />
            {itemCount > 0 && (
              <span className="absolute -top-1 -end-1 bg-accent text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                {itemCount}
              </span>
            )}
          </LocalizedLink>

          <button
            onClick={onMenuOpen}
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center text-ink btn-press"
            aria-label={dict.nav.menu}
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
