import { NextRequest, NextResponse } from "next/server";
import { success, error, validateBody } from "@/lib/api";
import { isValidEmail } from "@/lib/utils";

interface LoginBody {
  email: string;
  password: string;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as LoginBody | null;
  if (!body) return error("Corps de requête invalide", 400);

  const { valid, missing } = validateBody<LoginBody>(body, ["email", "password"]);
  if (!valid) return error(`Champs manquants: ${missing?.join(", ")}`, 422);

  if (!isValidEmail(body.email)) return error("Email invalide", 422);

  // In production: verify credentials against DB, create session, set HttpOnly cookie.
  const response = NextResponse.json(
    { success: true, data: { userId: "usr_1", email: body.email }, message: "Connexion réussie" },
    { status: 200 }
  );
  response.cookies.set("nexus-session", "mock_session_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });
  return response;
}
