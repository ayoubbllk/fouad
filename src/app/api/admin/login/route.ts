import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { jsonOk, jsonError, handleApiError, zodFirstError } from "@/lib/api/response";
import { loginSchema } from "@/lib/api/validators";
import {
  createAdminSession,
  setSessionCookie,
  clearSessionCookie,
  getAdminFromSession,
} from "@/lib/api/auth";
import { getDb } from "@/lib/db";
import { adminUsers } from "@/lib/db/schema";
import { ensureDbReady } from "@/lib/db/ready";

export async function POST(req: Request) {
  try {
    await ensureDbReady();
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(zodFirstError(parsed.error));
    }

    const db = getDb();
    const users = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, parsed.data.email))
      .limit(1);

    const user = users[0];
    if (!user) {
      return jsonError("Email ou mot de passe incorrect", 401);
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return jsonError("Email ou mot de passe incorrect", 401);
    }

    const token = await createAdminSession(user.id);
    const response = jsonOk({
      user: { email: user.email, name: user.name, role: user.role },
    });
    response.cookies.set(setSessionCookie(token));
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(clearSessionCookie());
  return response;
}

export async function GET() {
  try {
    const admin = await getAdminFromSession();
    if (!admin) {
      return jsonError("Non autorisé", 401);
    }
    return jsonOk(admin);
  } catch (error) {
    return handleApiError(error);
  }
}
