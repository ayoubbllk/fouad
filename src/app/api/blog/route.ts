import { NextRequest } from "next/server";
import { jsonOk, handleApiError } from "@/lib/api/response";
import { getAllArticles } from "@/server/services/blog.service";
import { ensureDbReady } from "@/lib/db/ready";
import type { Locale } from "@/i18n/config";
import { defaultLocale } from "@/i18n/config";

export async function GET(req: NextRequest) {
  try {
    await ensureDbReady();
    const locale = (req.nextUrl.searchParams.get("locale") ?? defaultLocale) as Locale;
    const articles = await getAllArticles(locale);
    return jsonOk(articles);
  } catch (error) {
    return handleApiError(error);
  }
}
