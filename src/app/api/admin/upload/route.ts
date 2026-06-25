import { NextRequest } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { jsonOk, jsonError, handleApiError } from "@/lib/api/response";
import { requireAdmin } from "@/lib/api/auth";
import {
  ALLOWED_IMAGE_TYPES,
  ALLOWED_VIDEO_TYPES,
  MAX_IMAGE_SIZE,
  MAX_VIDEO_SIZE,
} from "@/lib/media";

const UPLOAD_DIRS = ["products", "blog", "categories"] as const;

function getExtension(mime: string) {
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "video/quicktime": ".mov",
  };
  return map[mime] ?? "";
}

export async function POST(req: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) ?? "products";

    if (!file) return jsonError("Aucun fichier envoyé");
    if (!UPLOAD_DIRS.includes(folder as (typeof UPLOAD_DIRS)[number])) {
      return jsonError("Dossier invalide");
    }

    const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
    const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);

    if (!isImage && !isVideo) {
      return jsonError("Format non supporté (jpg, png, webp, gif, mp4, webm)");
    }

    const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
    if (file.size > maxSize) {
      return jsonError(
        `Fichier trop volumineux (max ${isVideo ? "80" : "10"} Mo)`
      );
    }

    const ext = getExtension(file.type);
    const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads", folder);

    await mkdir(uploadDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, filename), buffer);

    const url = `/uploads/${folder}/${filename}`;
    return jsonOk({ url, type: isVideo ? "video" : "image" }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
