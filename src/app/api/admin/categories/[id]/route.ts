import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { homeCategoryUpdateSchema } from "@/lib/api/validators";
import {
  getHomeCategoryById,
  updateHomeCategory,
  deleteHomeCategory,
} from "@/server/services/home-categories.service";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const category = await getHomeCategoryById(params.id);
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
    const parsed = homeCategoryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const category = await updateHomeCategory(params.id, parsed.data);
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

    await deleteHomeCategory(params.id);
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
