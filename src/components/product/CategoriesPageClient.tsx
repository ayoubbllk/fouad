"use client";

import { LocalizedLink, useT } from "@/context/LocaleContext";
import { useProductCategories } from "@/context/ProductCategoriesContext";
import { products } from "@/data/products";
import { Lock } from "lucide-react";
import Image from "next/image";

export default function CategoriesPageClient() {
  const dict = useT();
  const { categories, loading } = useProductCategories();

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto">
      <h1 className="font-display font-bold text-2xl text-ink mb-2">
        {dict.categories.title}
      </h1>
      <p className="text-sm font-sans text-muted mb-6">{dict.categories.subtitle}</p>

      <LocalizedLink
        href="/products"
        className="flex items-center gap-4 bg-card border border-accent/50 rounded-xl p-4 mb-4 btn-press glow-hover"
      >
        <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
          <Lock className="w-6 h-6 text-accent" />
        </div>
        <div>
          <h2 className="font-display font-semibold text-ink">{dict.products.title}</h2>
          <p className="text-xs font-sans text-muted">
            {products.length} {dict.common.products} {dict.products.availablePlural}
          </p>
        </div>
      </LocalizedLink>

      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 bg-line rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            return (
              <LocalizedLink
                key={cat.id}
                href={`/products?category=${cat.id}`}
                className="flex items-center gap-4 bg-card border border-line rounded-xl p-4 btn-press glow-hover overflow-hidden"
              >
                <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-paper">
                  <Image
                    src={cat.image}
                    alt={cat.label}
                    fill
                    className="object-cover"
                    unoptimized={cat.image.startsWith("/uploads/")}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-display font-semibold text-ink">{cat.label}</h2>
                  <p className="text-xs font-sans text-accent mt-1">
                    {count} {count > 1 ? dict.common.products : dict.common.product}
                  </p>
                </div>
              </LocalizedLink>
            );
          })}
        </div>
      )}
    </div>
  );
}
