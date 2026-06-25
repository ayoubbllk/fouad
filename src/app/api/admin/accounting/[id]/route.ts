import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { accountingUpdateSchema } from "@/lib/api/validators";
import {
  getEntryById,
  updateEntry,
  deleteEntry,
} from "@/server/services/accounting.service";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const entry = await getEntryById(params.id);
    if (!entry) return jsonError("Écriture introuvable", 404);
    return jsonOk(entry);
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
    const parsed = accountingUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const entry = await updateEntry(params.id, parsed.data);
    if (!entry) return jsonError("Écriture introuvable", 404);
    return jsonOk(entry);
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

    await deleteEntry(params.id);
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
