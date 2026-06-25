import { NextRequest } from "next/server";
import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import {
  createOrderSchema,
  singleProductOrderSchema,
} from "@/lib/api/validators";
import { createOrder } from "@/server/services/orders.service";
import { ensureDbReady } from "@/lib/db/ready";

export async function POST(req: NextRequest) {
  try {
    await ensureDbReady();
    const body = await req.json();

    if (body.productId && !body.items) {
      const parsed = singleProductOrderSchema.safeParse(body);
      if (!parsed.success) {
        return jsonError(zodFirstError(parsed.error));
      }
      const { productId, quantity, frequency, ...customer } = parsed.data;
      const order = await createOrder({
        ...customer,
        items: [{ productId, quantity, frequency }],
      });
      return jsonOk(order, 201);
    }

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
