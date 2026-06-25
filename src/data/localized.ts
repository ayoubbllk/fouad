import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { Product } from "@/types/product";
import { products } from "./products";
import { productTranslationsAr } from "./product-translations";

type ProductTranslation = {
  name: string;
  description: string;
};

const productTranslations: Record<
  string,
  Partial<Record<Locale, ProductTranslation>>
> = Object.fromEntries(
  Object.entries(productTranslationsAr).map(([id, tr]) => [
    id,
    {
      ar: { name: tr.nameAr, description: tr.descriptionAr },
    },
  ])
);

export function getCategoryLabel(
  categoryId: string,
  dict: Dictionary
): string {
  const map: Record<string, string> = {
    all: dict.products.all,
    serrures: dict.products.catSerrures,
    digicodes: dict.products.catDigicodes,
    lecteurs: dict.products.catLecteurs,
    alimentations: dict.products.catAlimentations,
    accessoires: dict.products.catAccessoires,
  };
  return map[categoryId] ?? categoryId;
}

export function getLocalizedProduct(
  product: Product,
  locale: Locale
): Product {
  if (locale === "fr") return product;
  const tr = productTranslations[product.id]?.[locale];
  if (!tr) return product;
  return { ...product, name: tr.name, description: tr.description };
}

export function getLocalizedProducts(locale: Locale): Product[] {
  return products.map((p) => getLocalizedProduct(p, locale));
}
