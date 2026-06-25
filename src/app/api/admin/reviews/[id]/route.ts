import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { reviewStatusSchema } from "@/lib/api/validators";
import { ensureDbReady } from "@/lib/db/ready";
import {
  deleteReview,
  updateReviewStatus,
} from "@/server/services/reviews.service";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await ensureDbReady();
    const body = await req.json();
    const parsed = reviewStatusSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    await updateReviewStatus(params.id, parsed.data.status);
    return jsonOk({ updated: true });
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

    await ensureDbReady();
    await deleteReview(params.id);
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
