import { NextRequest } from "next/server";
import { jsonOk, jsonError, handleApiError } from "@/lib/api/response";
import { getProductById } from "@/server/services/products.service";
import { ensureDbReady } from "@/lib/db/ready";
import { defaultLocale, type Locale } from "@/i18n/config";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await ensureDbReady();
    const locale = (req.nextUrl.searchParams.get("locale") ?? defaultLocale) as Locale;
    const product = await getProductById(params.id, locale);

    if (!product) {
      return jsonError("Produit introuvable", 404);
    }

    return jsonOk(product);
  } catch (error) {
    return handleApiError(error);
  }
}
