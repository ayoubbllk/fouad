import { NextRequest } from "next/server";
import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import { accountingEntrySchema } from "@/lib/api/validators";
import {
  getAllEntries,
  getAccountingSummary,
  createEntry,
  deleteEntry,
} from "@/server/services/accounting.service";

export async function GET(req: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { searchParams } = req.nextUrl;
    const view = searchParams.get("view");

    if (view === "summary") {
      const from = searchParams.get("from") ?? undefined;
      const to = searchParams.get("to") ?? undefined;
      const summary = await getAccountingSummary(from, to);
      return jsonOk(summary);
    }

    const type = searchParams.get("type") ?? undefined;
    const from = searchParams.get("from") ?? undefined;
    const to = searchParams.get("to") ?? undefined;
    const entries = await getAllEntries({ type, from, to });
    return jsonOk(entries);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const parsed = accountingEntrySchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const id = await createEntry(parsed.data);
    return jsonOk({ id }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const id = req.nextUrl.searchParams.get("id");
    if (!id) return jsonError("ID requis");

    await deleteEntry(id);
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
