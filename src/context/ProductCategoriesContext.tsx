"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLocale } from "@/context/LocaleContext";
import { getCategoryLabel } from "@/data/localized";
import type { Dictionary } from "@/i18n/dictionaries/fr";

export interface ProductCategoryItem {
  id: string;
  label: string;
  image: string;
  sortOrder: number;
}

interface ProductCategoriesContextValue {
  categories: ProductCategoryItem[];
  loading: boolean;
  getLabel: (id: string) => string;
  catalogCategories: Array<{ id: string; label: string }>;
}

const ProductCategoriesContext =
  createContext<ProductCategoriesContextValue | null>(null);

export function ProductCategoriesProvider({ children }: { children: ReactNode }) {
  const { locale } = useLocale();
  const [categories, setCategories] = useState<ProductCategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/product-categories?locale=${locale}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setCategories(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [locale]);

  const getLabel = useCallback(
    (id: string) => {
      if (id === "all") return "";
      const found = categories.find((c) => c.id === id);
      return found?.label ?? id;
    },
    [categories]
  );

  const catalogCategories = useMemo(
    () => [
      { id: "all", label: "" },
      ...categories.map((c) => ({ id: c.id, label: c.label })),
    ],
    [categories]
  );

  const value = useMemo(
    () => ({ categories, loading, getLabel, catalogCategories }),
    [categories, loading, getLabel, catalogCategories]
  );

  return (
    <ProductCategoriesContext.Provider value={value}>
      {children}
    </ProductCategoriesContext.Provider>
  );
}

export function useProductCategories() {
  const ctx = useContext(ProductCategoriesContext);
  if (!ctx) {
    throw new Error(
      "useProductCategories must be used within ProductCategoriesProvider"
    );
  }
  return ctx;
}

export function useCategoryLabel(
  categoryId: string,
  dict?: Dictionary
): string {
  const { getLabel, loading } = useProductCategories();

  if (!loading && getLabel(categoryId) !== categoryId) {
    return getLabel(categoryId);
  }

  if (dict) {
    return getCategoryLabel(categoryId as Parameters<typeof getCategoryLabel>[0], dict);
  }

  return categoryId;
}
