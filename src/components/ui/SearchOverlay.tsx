"use client";

import { LocalizedLink, useLocale, useT } from "@/context/LocaleContext";
import { getLocalizedProduct } from "@/data/localized";
import {
  getMatchingSuggestions,
  searchProducts,
  searchSuggestions,
} from "@/data/search";
import { t } from "@/i18n/get-dictionary";
import { formatPrice } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Radio, Search, X, Zap } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const dict = useT();
  const { locale } = useLocale();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  const results = searchProducts(query).map((p) => getLocalizedProduct(p, locale));
  const suggestions = query.trim()
    ? getMatchingSuggestions(query)
    : searchSuggestions.slice(0, 6);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[60] bg-paper flex flex-col safe-top"
        >
          <div className="flex items-center gap-3 px-4 py-4 md:px-8 md:py-6 border-b border-line max-w-4xl mx-auto w-full">
            <Search className="w-6 h-6 text-accent shrink-0" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.search.placeholderMobile}
              className="flex-1 bg-transparent text-ink font-sans text-lg md:text-xl outline-none placeholder:text-muted"
            />
            <button
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-muted btn-press hover:text-ink transition-colors duration-300"
              aria-label={dict.nav.closeSearch}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto max-w-4xl mx-auto w-full px-4 md:px-8 py-4">
            <div className="mb-6">
              <p className="text-xs font-sans text-muted uppercase tracking-wider mb-3 flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-accent" />
                {dict.search.suggestions}
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s.query}
                    onClick={() => setQuery(s.query)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-card border border-line text-sm font-sans text-ink hover:border-accent hover:shadow-lift transition-all duration-300 btn-press min-h-[44px]"
                  >
                    {s.type === "frequency" && (
                      <Radio className="w-3.5 h-3.5 text-accent" />
                    )}
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {query.trim() === "" && (
              <p className="text-muted text-sm font-sans py-4 text-center">
                {dict.search.tryExamples}
              </p>
            )}

            {query.trim() !== "" && results.length === 0 && (
              <p className="text-muted text-sm font-sans py-4 text-center">
                {t(dict.search.noResults, { query })}
              </p>
            )}

            {results.length > 0 && (
              <div>
                <p className="text-xs font-sans text-muted mb-3">
                  {results.length > 1
                    ? t(dict.search.resultsPlural, { count: results.length })
                    : t(dict.search.results, { count: results.length })}
                </p>
                {results.map((product) => (
                  <LocalizedLink
                    key={product.id}
                    href={`/products/${product.id}`}
                    onClick={onClose}
                    className="flex items-center gap-3 py-3 border-b border-line btn-press hover:bg-card/50 rounded-lg px-2 transition-colors duration-300"
                  >
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-card">
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-semibold text-ink text-sm truncate">
                        {product.name}
                      </p>
                      <p className="text-accent text-sm font-sans">
                        {formatPrice(product.price, locale)}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-sans px-2 py-0.5 rounded-full ${
                        product.stock
                          ? "bg-success/10 text-success"
                          : "bg-danger/15 text-danger"
                      }`}
                    >
                      {product.stock ? dict.common.inStock : dict.common.outOfStock}
                    </span>
                  </LocalizedLink>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
