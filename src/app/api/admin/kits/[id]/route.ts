import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { kitUpdateSchema } from "@/lib/api/validators";
import {
  deleteKit,
  getKitRow,
  rowToKitAdmin,
  updateKit,
} from "@/server/services/kits.service";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const row = await getKitRow(params.id);
    if (!row) return jsonError("Kit introuvable", 404);
    return jsonOk(rowToKitAdmin(row));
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
    const parsed = kitUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const kit = await updateKit(params.id, parsed.data);
    if (!kit) return jsonError("Kit introuvable", 404);
    return jsonOk(rowToKitAdmin(kit));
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

    await deleteKit(params.id);
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
