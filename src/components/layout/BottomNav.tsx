"use client";

import { LocalizedLink, useT } from "@/context/LocaleContext";
import { stripLocale } from "@/i18n/paths";
import { useCartStore } from "@/store/cartStore";
import { cn } from "@/lib/utils";
import { Grid3X3, Home, ShoppingCart, User } from "lucide-react";
import { usePathname } from "next/navigation";

export default function BottomNav() {
  const pathname = usePathname();
  const path = stripLocale(pathname);
  const dict = useT();
  const itemCount = useCartStore((s) => s.getItemCount());

  const navItems = [
    { href: "/", label: dict.nav.home, icon: Home },
    { href: "/categories", label: dict.nav.categories, icon: Grid3X3 },
    { href: "/cart", label: dict.nav.cart, icon: ShoppingCart },
    { href: "/account", label: dict.nav.account, icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-line pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="flex items-center justify-around h-16">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/" ? path === "/" : path.startsWith(href);

          return (
            <LocalizedLink
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 min-w-[64px] min-h-[44px] btn-press",
                isActive ? "text-accent" : "text-muted"
              )}
            >
              <div className="relative">
                <Icon className="w-6 h-6" />
                {href === "/cart" && itemCount > 0 && (
                  <span className="absolute -top-1.5 -end-2 bg-accent text-white text-[9px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-sans font-medium">{label}</span>
            </LocalizedLink>
          );
        })}
      </div>
    </nav>
  );
}
