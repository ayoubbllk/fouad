import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { orderUpdateSchema } from "@/lib/api/validators";
import {
  getOrderById,
  updateOrder,
  deleteOrder,
} from "@/server/services/orders.service";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const order = await getOrderById(params.id);
    if (!order) return jsonError("Commande introuvable", 404);
    return jsonOk(order);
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
    const parsed = orderUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const order = await updateOrder(params.id, parsed.data);
    if (!order) return jsonError("Commande introuvable", 404);
    return jsonOk(order);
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

    const deleted = await deleteOrder(params.id);
    if (!deleted) return jsonError("Commande introuvable", 404);
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
