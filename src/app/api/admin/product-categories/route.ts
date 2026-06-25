import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { productCategoryCreateSchema } from "@/lib/api/validators";
import {
  getAllProductCategoriesAdmin,
  createProductCategory,
} from "@/server/services/product-categories.service";

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const categories = await getAllProductCategoriesAdmin();
    return jsonOk(categories);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const parsed = productCategoryCreateSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const category = await createProductCategory(parsed.data);
    return jsonOk(category, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
