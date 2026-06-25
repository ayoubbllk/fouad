import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { productCategoryUpdateSchema } from "@/lib/api/validators";
import {
  getProductCategoryById,
  updateProductCategory,
  deleteProductCategory,
} from "@/server/services/product-categories.service";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const category = await getProductCategoryById(params.id);
    if (!category) return jsonError("Catégorie introuvable", 404);

    return jsonOk(category);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const parsed = productCategoryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const category = await updateProductCategory(params.id, parsed.data);
    if (!category) return jsonError("Catégorie introuvable", 404);

    return jsonOk(category);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await deleteProductCategory(params.id);
    return jsonOk({ deleted: true });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Impossible")) {
      return jsonError(error.message, 400);
    }
    return handleApiError(error);
  }
}
