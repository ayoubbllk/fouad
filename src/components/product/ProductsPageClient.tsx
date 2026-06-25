"use client";

import CatalogSidebar from "@/components/product/CatalogSidebar";
import ProductCard from "@/components/product/ProductCard";
import Button from "@/components/ui/Button";
import { useLocale, useT } from "@/context/LocaleContext";
import { useProductCategories } from "@/context/ProductCategoriesContext";
import { getCategoryLabel } from "@/data/localized";
import { cn } from "@/lib/utils";
import { Product } from "@/types/product";
import { SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

type SortOption = "relevance" | "price-asc" | "price-desc" | "newest";

const MOBILE_ITEMS = 6;
const DESKTOP_ITEMS = 9;

function ProductsContent() {
  const searchParams = useSearchParams();
  const dict = useT();
  const { locale } = useLocale();
  const { categories: productCategories, getLabel } = useProductCategories();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products?locale=${locale}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setAllProducts(res.data);
        } else {
          setAllProducts([]);
        }
        setLoading(false);
      })
      .catch(() => {
        setAllProducts([]);
        setLoading(false);
      });
  }, [locale]);

  const sortOptions: { id: SortOption; label: string }[] = [
    { id: "relevance", label: dict.products.sortRelevance },
    { id: "price-asc", label: dict.products.sortPriceAsc },
    { id: "price-desc", label: dict.products.sortPriceDesc },
    { id: "newest", label: dict.products.sortNewest },
  ];

  const initialCategory = searchParams.get("category") || "all";
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [sort, setSort] = useState<SortOption>("relevance");
  const [visibleCount, setVisibleCount] = useState(DESKTOP_ITEMS);

  const productCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    productCategories.forEach((cat) => {
      counts[cat.id] = allProducts.filter((p) => p.category === cat.id).length;
    });
    return counts;
  }, [allProducts, productCategories]);

  const navCategories = useMemo(
    () => [
      { id: "all", label: dict.products.all },
      ...productCategories.map((c) => ({ id: c.id, label: c.label })),
    ],
    [productCategories, dict.products.all]
  );

  const filtered = useMemo(() => {
    const result: Product[] =
      activeCategory === "all"
        ? [...allProducts]
        : allProducts.filter((p) => p.category === activeCategory);

    switch (sort) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
    }

    return result;
  }, [activeCategory, sort, allProducts]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  const activeLabel =
    activeCategory === "all"
      ? dict.products.all
      : getLabel(activeCategory) !== activeCategory
        ? getLabel(activeCategory)
        : getCategoryLabel(activeCategory, dict);

  const handleCategoryChange = (id: string) => {
    setActiveCategory(id);
    setVisibleCount(DESKTOP_ITEMS);
  };

  if (loading) {
    return (
      <div className="px-4 py-8 text-center text-muted font-sans">
        {dict.products.loadingCatalog}
      </div>
    );
  }

  return (
    <div>
      <div className="md:hidden">
        <div className="sticky top-14 z-20 bg-paper/95 backdrop-blur-md border-b border-line">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide px-4 py-3">
            {navCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={cn(
                  "shrink-0 px-4 py-2 rounded-full text-sm font-sans font-medium btn-press min-h-[44px]",
                  activeCategory === cat.id
                    ? "bg-accent text-white"
                    : "bg-card text-muted border border-line"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto scrollbar-hide px-4 pb-3">
            {sortOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setSort(opt.id)}
                className={cn(
                  "shrink-0 px-3 py-1.5 rounded-lg text-xs font-sans btn-press min-h-[44px]",
                  sort === opt.id
                    ? "text-accent border border-accent/50"
                    : "text-muted"
                )}
              >
                {opt.id === "price-asc"
                  ? dict.products.priceUp
                  : opt.id === "price-desc"
                    ? dict.products.priceDown
                    : opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 py-4">
          <p className="text-xs font-sans text-muted mb-3">
            {filtered.length}{" "}
            {filtered.length > 1 ? dict.common.products : dict.common.product}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} variant="grid" />
            ))}
          </div>
          {hasMore && (
            <div className="mt-6 flex justify-center">
              <Button
                variant="outline"
                fullWidth
                onClick={() => setVisibleCount((c) => c + MOBILE_ITEMS)}
              >
                {dict.common.seeMore}
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="hidden md:block max-w-7xl mx-auto px-6 lg:px-8 py-8">
        <div className="mb-8">
          <p className="tech-label text-accent mb-2">{dict.products.catalogLabel}</p>
          <h1 className="font-display font-bold text-3xl lg:text-4xl text-ink">
            {dict.products.title}
          </h1>
          <p className="font-sans text-muted mt-2 max-w-2xl">{dict.products.subtitle}</p>
        </div>

        <div className="flex gap-8 lg:gap-10">
          <CatalogSidebar
            activeCategory={activeCategory}
            onCategoryChange={handleCategoryChange}
            productCounts={productCounts}
            totalCount={allProducts.length}
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-line">
              <div>
                <h2 className="font-display font-bold text-xl text-ink">{activeLabel}</h2>
                <p className="text-sm font-sans text-muted mt-0.5">
                  {filtered.length}{" "}
                  {filtered.length > 1 ? dict.common.products : dict.common.product}{" "}
                  {filtered.length > 1
                    ? dict.products.availablePlural
                    : dict.products.available}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <SlidersHorizontal className="w-4 h-4 text-accent shrink-0" />
                <label htmlFor="sort-desktop" className="sr-only">
                  {dict.products.sortBy}
                </label>
                <select
                  id="sort-desktop"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="h-11 px-4 pe-10 bg-card border border-line rounded-lg text-sm font-sans text-ink outline-none focus:border-accent focus:shadow-lift transition-all duration-300 cursor-pointer min-w-[200px]"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {visible.length === 0 ? (
              <div className="text-center py-16 bg-card border border-line rounded-xl">
                <p className="font-display text-ink text-lg">
                  {dict.products.emptyCategory}
                </p>
                <p className="text-sm font-sans text-muted mt-2">
                  {dict.products.emptyHint}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
                {visible.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    variant="desktop"
                  />
                ))}
              </div>
            )}

            {hasMore && (
              <div className="mt-10 flex justify-center">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => setVisibleCount((c) => c + DESKTOP_ITEMS)}
                >
                  {dict.products.loadMore}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPageClient() {
  const dict = useT();
  return (
    <Suspense
      fallback={
        <div className="px-4 py-8 text-center text-muted font-sans">
          {dict.products.loadingCatalog}
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
