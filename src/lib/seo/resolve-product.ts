import { getLocalizedProduct } from "@/data/localized";
import { getProductById as getStaticProduct, products as staticProducts } from "@/data/products";
import type { Locale } from "@/i18n/config";
import { getProductById } from "@/server/services/products.service";
import type { Product } from "@/types/product";

export async function resolveProduct(
  id: string,
  locale: Locale
): Promise<Product | null> {
  try {
    const dbProduct = await getProductById(id, locale);
    if (dbProduct) {
      const staticP = getStaticProduct(id);
      return {
        ...dbProduct,
        kitCompatible:
          dbProduct.kitCompatible?.length > 0
            ? dbProduct.kitCompatible
            : staticP?.kitCompatible ?? [],
      };
    }
  } catch {
    /* DB may be unavailable during build */
  }

  const staticP = getStaticProduct(id);
  return staticP ? getLocalizedProduct(staticP, locale) : null;
}

export async function resolveAllProductIds(): Promise<string[]> {
  try {
    const { getAllProductIds } = await import(
      "@/server/services/products.service"
    );
    const ids = await getAllProductIds();
    if (ids.length > 0) return ids;
  } catch {
    /* fallback */
  }
  return staticProducts.map((p) => p.id);
}
