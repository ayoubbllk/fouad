import { NextRequest } from "next/server";
import { jsonOk, handleApiError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { ensureDbReady } from "@/lib/db/ready";
import { getAllReviews } from "@/server/services/reviews.service";

export async function GET(req: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await ensureDbReady();
    const status = req.nextUrl.searchParams.get("status") ?? undefined;
    return jsonOk(await getAllReviews(status));
  } catch (error) {
    return handleApiError(error);
  }
}
