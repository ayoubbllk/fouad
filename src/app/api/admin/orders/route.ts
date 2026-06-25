import { NextRequest } from "next/server";
import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { createOrderSchema } from "@/lib/api/validators";
import { getAllOrders, createOrder } from "@/server/services/orders.service";

export async function GET(req: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const status = req.nextUrl.searchParams.get("status") ?? undefined;
    const orders = await getAllOrders(status);
    return jsonOk(orders);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const order = await createOrder(parsed.data);
    return jsonOk(order, 201);
  } catch (error) {
    if (error instanceof Error && error.message.includes("Stock")) {
      return jsonError(error.message, 409);
    }
    return handleApiError(error);
  }
}
