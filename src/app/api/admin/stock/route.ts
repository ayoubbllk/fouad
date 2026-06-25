import { NextRequest } from "next/server";
import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { stockMovementSchema } from "@/lib/api/validators";
import {
  getStockOverview,
  getStockMovements,
  addStock,
  deductStock,
  adjustStock,
} from "@/server/services/stock.service";

export async function GET(req: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const productId = req.nextUrl.searchParams.get("productId") ?? undefined;
    const view = req.nextUrl.searchParams.get("view");

    if (view === "movements") {
      const movements = await getStockMovements(productId);
      return jsonOk(movements);
    }

    const overview = await getStockOverview();
    return jsonOk(overview);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const parsed = stockMovementSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const { productId, type, quantity, notes } = parsed.data;

    if ((type === "in" || type === "out") && quantity <= 0) {
      return jsonError("La quantité doit être supérieure à 0");
    }

    let result;

    if (type === "in") {
      result = await addStock(productId, quantity, notes);
    } else if (type === "out") {
      result = await deductStock(productId, quantity, "out", undefined, notes);
    } else {
      result = await adjustStock(productId, quantity, notes);
    }

    return jsonOk(result, 201);
  } catch (error) {
    if (error instanceof Error) {
      return jsonError(error.message, 409);
    }
    return handleApiError(error);
  }
}
