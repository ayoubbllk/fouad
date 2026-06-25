import { NextRequest } from "next/server";
import { jsonOk, handleApiError } from "@/lib/api/response";
import { getAllProducts, searchProducts } from "@/server/services/products.service";
import { ensureDbReady } from "@/lib/db/ready";
import { defaultLocale, type Locale } from "@/i18n/config";

export async function GET(req: NextRequest) {
  try {
    await ensureDbReady();
    const { searchParams } = req.nextUrl;
    const locale = (searchParams.get("locale") ?? defaultLocale) as Locale;
    const category = searchParams.get("category") ?? undefined;
    const q = searchParams.get("q");

    if (q) {
      const results = await searchProducts(q, locale);
      return jsonOk(results);
    }

    const products = await getAllProducts(locale, category);
    return jsonOk(products);
  } catch (error) {
    return handleApiError(error);
  }
}
