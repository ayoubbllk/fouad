import { NextRequest } from "next/server";
import { jsonOk, jsonError, handleApiError } from "@/lib/api/response";
import { getArticleBySlug } from "@/server/services/blog.service";
import { ensureDbReady } from "@/lib/db/ready";
import type { Locale } from "@/i18n/config";
import { defaultLocale } from "@/i18n/config";

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    await ensureDbReady();
    const locale = (req.nextUrl.searchParams.get("locale") ?? defaultLocale) as Locale;
    const article = await getArticleBySlug(params.slug, locale);

    if (!article) {
      return jsonError("Article introuvable", 404);
    }

    return jsonOk(article);
  } catch (error) {
    return handleApiError(error);
  }
}
