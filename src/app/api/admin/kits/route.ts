import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { kitCreateSchema } from "@/lib/api/validators";
import { createKit, getAllKitsAdmin, rowToKitAdmin } from "@/server/services/kits.service";

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const kits = await getAllKitsAdmin();
    return jsonOk(kits);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const parsed = kitCreateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const kit = await createKit(parsed.data);
    if (!kit) return jsonError("Impossible de créer le kit");
    return jsonOk(rowToKitAdmin(kit), 201);
  } catch (error) {
    return handleApiError(error);
  }
}
