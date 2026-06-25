import { NextResponse } from "next/server";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function zodFirstError(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? "Données invalides";
}

export function handleApiError(error: unknown) {
  console.error("[API Error]", error);
  if (error instanceof Error) {
    return jsonError(error.message, 500);
  }
  return jsonError("Une erreur interne est survenue", 500);
}
