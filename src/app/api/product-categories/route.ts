import { jsonOk, handleApiError } from "@/lib/api/response";
import { getActiveProductCategories } from "@/server/services/product-categories.service";
import type { Locale } from "@/i18n/config";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const locale = (searchParams.get("locale") ?? "fr") as Locale;
    const categories = await getActiveProductCategories(locale);
    return jsonOk(categories);
  } catch (error) {
    return handleApiError(error);
  }
}
