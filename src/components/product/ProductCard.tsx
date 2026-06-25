"use client";

import { LocalizedLink, useLocale, useT } from "@/context/LocaleContext";
import { useCategoryLabel } from "@/context/ProductCategoriesContext";
import Skeleton from "@/components/ui/Skeleton";
import { Product } from "@/types/product";
import { formatPrice } from "@/lib/utils";
import Image from "next/image";
import { useState } from "react";

interface ProductCardProps {
  product: Product;
  variant?: "grid" | "list" | "desktop";
}

export default function ProductCard({
  product,
  variant = "grid",
}: ProductCardProps) {
  const [loaded, setLoaded] = useState(false);
  const dict = useT();
  const { locale } = useLocale();
  const categoryLabel = useCategoryLabel(product.category, dict);

  if (variant === "desktop") {
    return (
      <LocalizedLink
        href={`/products/${product.id}`}
        className="group block bg-card border border-line rounded-2xl overflow-hidden btn-press hover:border-accent hover:shadow-glow-blue transition-all duration-300"
      >
        <div className="relative aspect-[4/3] bg-paper overflow-hidden">
          {!loaded && <Skeleton className="absolute inset-0" />}
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            sizes="(max-width: 1024px) 33vw, 25vw"
            onLoad={() => setLoaded(true)}
          />
          {product.isNew && (
            <span className="absolute top-3 start-3 bg-accent/20 text-accent border border-accent/30 tech-label px-2.5 py-1 rounded-full">
              {dict.common.new}
            </span>
          )}
          <span
            className={`absolute top-3 end-3 tech-label px-2.5 py-1 rounded-full ${
              product.stock
                ? "bg-card/90 text-success border border-success/30"
                : "bg-card/90 text-accent border border-accent/30"
            }`}
          >
            {product.stock ? dict.common.inStock : dict.common.outOfStock}
          </span>
        </div>
        <div className="p-4">
          <p className="tech-label text-muted mb-1.5">
            {categoryLabel}
            {product.frequency && ` · ${product.frequency}`}
          </p>
          <h3 className="font-display font-semibold text-ink text-base line-clamp-2 min-h-[2.75rem] group-hover:text-accent transition-colors duration-300">
            {product.name}
          </h3>
          <p className="text-xs font-sans text-muted mt-2 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-line">
            <span className="font-display font-bold text-ink text-xl">
              {formatPrice(product.price, locale)}
            </span>
            <span className="text-xs font-sans text-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              {dict.common.viewProduct} {locale === "ar" ? "←" : "→"}
            </span>
          </div>
        </div>
      </LocalizedLink>
    );
  }

  if (variant === "list") {
    return (
      <LocalizedLink
        href={`/products/${product.id}`}
        className="flex gap-3 p-3 bg-card border border-line rounded-2xl btn-press hover:border-accent hover:shadow-glow-blue transition-all duration-300"
      >
        <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-paper">
          {!loaded && <Skeleton className="absolute inset-0" />}
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover"
            loading="lazy"
            sizes="80px"
            onLoad={() => setLoaded(true)}
          />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-ink text-sm truncate">
            {product.name}
          </h3>
          <p className="font-display font-bold text-ink text-base mt-1">
            {formatPrice(product.price, locale)}
          </p>
          <span
            className={`inline-block mt-1 text-xs font-sans px-2 py-0.5 rounded-full ${
              product.stock
                ? "bg-success/10 text-success"
                : "bg-accent/10 text-accent"
            }`}
          >
            {product.stock ? dict.common.inStock : dict.common.outOfStock}
          </span>
        </div>
      </LocalizedLink>
    );
  }

  return (
    <LocalizedLink
      href={`/products/${product.id}`}
      className="block bg-card border border-line rounded-2xl overflow-hidden btn-press hover:border-accent hover:shadow-glow-blue transition-all duration-300"
    >
      <div className="relative aspect-square bg-paper">
        {!loaded && <Skeleton className="absolute inset-0" />}
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          className="object-cover"
          loading="lazy"
          sizes="(max-width: 768px) 50vw, 25vw"
          onLoad={() => setLoaded(true)}
        />
        {product.isNew && (
          <span className="absolute top-2 start-2 bg-accent/20 text-accent border border-accent/30 tech-label px-2 py-0.5 rounded-full">
            {dict.common.new}
          </span>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-display font-semibold text-ink text-sm line-clamp-2 min-h-[2.5rem]">
          {product.name}
        </h3>
        <div className="flex items-center justify-between mt-2">
          <span className="font-display font-bold text-ink text-base">
            {formatPrice(product.price, locale)}
          </span>
          <span
            className={`text-[10px] font-sans px-2 py-0.5 rounded-full ${
              product.stock
                ? "bg-success/10 text-success"
                : "bg-accent/10 text-accent"
            }`}
          >
            {product.stock ? dict.common.inStock : dict.common.outOfStock}
          </span>
        </div>
      </div>
    </LocalizedLink>
  );
}
