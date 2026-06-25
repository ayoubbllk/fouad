import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { quoteSchema } from "@/lib/api/validators";
import { createQuoteRequest } from "@/server/services/contacts.service";
import { ensureDbReady } from "@/lib/db/ready";

export async function POST(req: Request) {
  try {
    await ensureDbReady();
    const body = await req.json();
    const parsed = quoteSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const result = await createQuoteRequest(parsed.data);
    return jsonOk(result, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
