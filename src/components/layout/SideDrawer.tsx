"use client";

import { LocalizedLink, useLocale, useT } from "@/context/LocaleContext";
import { useProductCategories } from "@/context/ProductCategoriesContext";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { AnimatePresence, motion } from "framer-motion";
import { Lock, X } from "lucide-react";

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SideDrawer({ isOpen, onClose }: SideDrawerProps) {
  const dict = useT();
  const { locale } = useLocale();
  const { categories } = useProductCategories();
  const slideFrom = locale === "ar" ? "100%" : "-100%";

  const mainNav = [
    { label: dict.nav.home, href: "/" },
    { label: dict.nav.catalog, href: "/products" },
    { label: dict.nav.services, href: "/services" },
    { label: dict.footer.blogGuides, href: "/blog" },
    { label: dict.nav.about, href: "/about" },
    { label: dict.nav.contact, href: "/contact" },
  ];

  const subCategories = [
    { label: dict.footer.subBadges125, href: "/products?category=lecteurs" },
    { label: dict.footer.subBadges1356, href: "/products?category=lecteurs" },
    { label: dict.footer.subLocks, href: "/products?category=serrures" },
    { label: dict.footer.subDigicodes, href: "/products?category=digicodes" },
    { label: dict.footer.subPower, href: "/products?category=alimentations" },
    { label: dict.footer.subButtons, href: "/products?category=accessoires" },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/70 z-50"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: slideFrom }}
            animate={{ x: 0 }}
            exit={{ x: slideFrom }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed top-0 start-0 bottom-0 w-[300px] z-50 bg-card border-e border-line flex flex-col safe-top"
          >
            <div className="flex items-center justify-between px-4 h-14 border-b border-line">
              <LocalizedLink
                href="/"
                onClick={onClose}
                className="flex items-center gap-2 btn-press"
              >
                <Lock className="w-5 h-5 text-accent" />
                <span className="font-display font-bold text-xs text-ink tracking-wide">
                  {dict.common.brand}
                </span>
              </LocalizedLink>
              <button
                onClick={onClose}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-muted btn-press"
                aria-label={dict.nav.closeMenu}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 py-3 border-b border-line">
              <LanguageSwitcher className="w-full justify-center" />
            </div>

            <nav className="flex-1 overflow-y-auto py-4">
              <p className="px-4 text-xs font-sans text-muted uppercase tracking-wider mb-2">
                {dict.footer.navigation}
              </p>
              {mainNav.map((item) => (
                <LocalizedLink
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className="block px-4 py-3 font-display font-semibold text-ink hover:text-accent transition-colors duration-300 btn-press"
                >
                  {item.label}
                </LocalizedLink>
              ))}

              <div className="my-4 border-t border-line" />

              <p className="px-4 text-xs font-sans text-muted uppercase tracking-wider mb-2">
                {dict.products.categories}
              </p>
              {categories.map((cat) => (
                  <LocalizedLink
                    key={cat.id}
                    href={`/products?category=${cat.id}`}
                    onClick={onClose}
                    className="block px-4 py-2.5 text-sm font-sans text-muted hover:text-accent transition-colors duration-300 btn-press"
                  >
                    {cat.label}
                  </LocalizedLink>
                ))}

              <div className="my-4 border-t border-line" />

              <p className="px-4 text-xs font-sans text-muted uppercase tracking-wider mb-2">
                {dict.footer.subcategories}
              </p>
              {subCategories.map((sub) => (
                <LocalizedLink
                  key={sub.label}
                  href={sub.href}
                  onClick={onClose}
                  className="block px-4 py-2.5 text-sm font-sans text-muted hover:text-accent transition-colors duration-300 btn-press"
                >
                  {sub.label}
                </LocalizedLink>
              ))}
            </nav>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
