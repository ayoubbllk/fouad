import { jsonOk, handleApiError } from "@/lib/api/response";
import { ensureDbReady } from "@/lib/db/ready";
import { getAllKits } from "@/server/services/kits.service";
import { defaultLocale, type Locale } from "@/i18n/config";

export async function GET(req: Request) {
  try {
    await ensureDbReady();
    const { searchParams } = new URL(req.url);
    const locale = (searchParams.get("locale") as Locale) ?? defaultLocale;
    const kits = await getAllKits(locale);
    return jsonOk(kits);
  } catch (error) {
    return handleApiError(error);
  }
}
