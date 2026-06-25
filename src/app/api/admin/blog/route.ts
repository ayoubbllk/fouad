import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { blogCreateSchema } from "@/lib/api/validators";
import {
  getAllArticlesAdmin,
  createArticle,
} from "@/server/services/blog.service";

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const articles = await getAllArticlesAdmin();
    return jsonOk(articles);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const parsed = blogCreateSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const article = await createArticle(parsed.data);
    return jsonOk(article, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
