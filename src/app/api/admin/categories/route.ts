import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { homeCategoryCreateSchema } from "@/lib/api/validators";
import {
  getAllHomeCategoriesAdmin,
  createHomeCategory,
} from "@/server/services/home-categories.service";

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const categories = await getAllHomeCategoriesAdmin();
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
    const parsed = homeCategoryCreateSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const category = await createHomeCategory(parsed.data);
    return jsonOk(category, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
