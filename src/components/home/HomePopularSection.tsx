"use client";

import { LocalizedLink, useLocale, useT } from "@/context/LocaleContext";
import ProductCard from "@/components/product/ProductCard";
import { Product } from "@/types/product";
import { useEffect, useState } from "react";

export default function HomePopularSection() {
  const dict = useT();
  const { locale } = useLocale();
  const [featured, setFeatured] = useState<Product[]>([]);

  useEffect(() => {
    fetch(`/api/products?locale=${locale}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setFeatured(res.data.slice(0, 4));
        } else {
          setFeatured([]);
        }
      })
      .catch(() => setFeatured([]));
  }, [locale]);

  return (
    <section className="px-4 md:px-8 py-14 max-w-6xl mx-auto">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="tech-label text-accent mb-2">{dict.home.sections.popular.label}</p>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-ink">
            {dict.home.sections.popular.title}
          </h2>
        </div>
        <LocalizedLink
          href={dict.home.sections.popular.href}
          className="text-sm font-sans font-medium text-ink hover:text-accent transition-colors duration-300 shrink-0"
        >
          {dict.common.seeAll} {dict.common.arrow}
        </LocalizedLink>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {featured.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
