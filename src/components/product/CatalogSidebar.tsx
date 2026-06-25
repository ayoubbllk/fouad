"use client";

import { useT } from "@/context/LocaleContext";
import { useProductCategories } from "@/context/ProductCategoriesContext";
import { cn } from "@/lib/utils";
import { ChevronRight, LayoutGrid } from "lucide-react";

interface CatalogSidebarProps {
  activeCategory: string;
  onCategoryChange: (id: string) => void;
  productCounts: Record<string, number>;
  totalCount: number;
}

export default function CatalogSidebar({
  activeCategory,
  onCategoryChange,
  productCounts,
  totalCount,
}: CatalogSidebarProps) {
  const dict = useT();
  const { categories, getLabel } = useProductCategories();

  const navCategories = [
    { id: "all", label: dict.products.all },
    ...categories.map((c) => ({ id: c.id, label: c.label })),
  ];

  return (
    <aside className="hidden md:block w-64 lg:w-72 shrink-0">
      <div className="sticky top-20 bg-card border border-line rounded-xl p-5">
        <div className="flex items-center gap-2 mb-5 pb-4 border-b border-line">
          <LayoutGrid className="w-5 h-5 text-accent" />
          <h2 className="font-display font-bold text-sm text-ink tracking-wide">
            {dict.products.categories}
          </h2>
        </div>

        <nav className="flex flex-col gap-1">
          {navCategories.map((cat) => {
            const count =
              cat.id === "all" ? totalCount : productCounts[cat.id] ?? 0;
            const isActive = activeCategory === cat.id;
            const label = cat.id === "all" ? cat.label : getLabel(cat.id);

            return (
              <button
                key={cat.id}
                onClick={() => onCategoryChange(cat.id)}
                className={cn(
                  "flex items-center justify-between w-full px-3 py-3 rounded-lg text-start transition-all duration-300 btn-press min-h-[44px] group",
                  isActive
                    ? "bg-accent/15 border border-accent/40 text-accent shadow-lift"
                    : "text-muted hover:text-ink hover:bg-line/50 border border-transparent"
                )}
              >
                <span className="font-display font-semibold text-sm">
                  {label}
                </span>
                <span className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "text-xs font-sans px-2 py-0.5 rounded-full",
                      isActive ? "bg-accent/20 text-accent" : "bg-line text-muted"
                    )}
                  >
                    {count}
                  </span>
                  <ChevronRight
                    className={cn(
                      "w-4 h-4 transition-transform duration-300 rtl:rotate-180",
                      isActive
                        ? "text-accent"
                        : "text-muted opacity-0 group-hover:opacity-100"
                    )}
                  />
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mt-6 pt-4 border-t border-line">
          <p className="text-[11px] font-sans text-muted leading-relaxed">
            {dict.products.sidebarHelp}
          </p>
        </div>
      </div>
    </aside>
  );
}
