import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { blogUpdateSchema } from "@/lib/api/validators";
import {
  getArticleRowById,
  updateArticle,
  deleteArticle,
} from "@/server/services/blog.service";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const article = await getArticleRowById(params.id);
    if (!article) return jsonError("Article introuvable", 404);

    return jsonOk({
      ...article,
      contentFr: JSON.parse(article.contentFr),
      contentAr: article.contentAr ? JSON.parse(article.contentAr) : null,
      galleryImages: JSON.parse(article.galleryImages ?? "[]"),
      videos: JSON.parse(article.videos ?? "[]"),
    });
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
    const parsed = blogUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const article = await updateArticle(params.id, parsed.data);

    if (!article) return jsonError("Article introuvable", 404);
    return jsonOk(article);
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

    await deleteArticle(params.id);
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
