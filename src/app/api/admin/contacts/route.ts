import { NextRequest } from "next/server";
import { jsonOk, handleApiError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import {
  getAllContactMessages,
  deleteContactMessage,
  updateContactStatus,
  getAllQuoteRequests,
  deleteQuoteRequest,
  updateQuoteStatus,
  getAllNewsletterSubscribers,
  deleteNewsletterSubscriber,
} from "@/server/services/contacts-admin.service";

export async function GET(req: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const type = req.nextUrl.searchParams.get("type") ?? "messages";

    if (type === "quotes") return jsonOk(await getAllQuoteRequests());
    if (type === "newsletter") return jsonOk(await getAllNewsletterSubscribers());
    return jsonOk(await getAllContactMessages());
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const body = await req.json();
    const { id, type, status } = body as {
      id: string;
      type: string;
      status: string;
    };

    if (type === "quotes") await updateQuoteStatus(id, status);
    else await updateContactStatus(id, status);

    return jsonOk({ updated: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const id = req.nextUrl.searchParams.get("id");
    const type = req.nextUrl.searchParams.get("type") ?? "messages";
    if (!id) return jsonOk({ deleted: false });

    if (type === "quotes") await deleteQuoteRequest(id);
    else if (type === "newsletter") await deleteNewsletterSubscriber(id);
    else await deleteContactMessage(id);

    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
