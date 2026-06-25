import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { productUpdateSchema } from "@/lib/api/validators";
import {
  updateProduct,
  deleteProduct,
  rowToProductAdmin,
  getProductRow,
} from "@/server/services/products.service";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const row = await getProductRow(params.id);
    if (!row) return jsonError("Produit introuvable", 404);

    return jsonOk(rowToProductAdmin(row));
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
    const parsed = productUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const product = await updateProduct(params.id, parsed.data);
    if (!product) return jsonError("Produit introuvable", 404);

    return jsonOk(product);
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

    await deleteProduct(params.id);
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
