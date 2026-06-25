import { NextRequest } from "next/server";
import {
  jsonOk,
  jsonError,
  handleApiError,
  zodFirstError,
} from "@/lib/api/response";
import { productReviewSchema } from "@/lib/api/validators";
import { ensureDbReady } from "@/lib/db/ready";
import {
  createProductReview,
  getApprovedReviewsForProduct,
} from "@/server/services/reviews.service";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await ensureDbReady();
    const summary = await getApprovedReviewsForProduct(params.id);
    return jsonOk(summary);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await ensureDbReady();
    const body = await req.json();
    const parsed = productReviewSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const result = await createProductReview({
      productId: params.id,
      ...parsed.data,
    });

    return jsonOk(result, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
