import { NextRequest } from "next/server";
import { success, error, validateBody } from "@/lib/api";

interface ResetPasswordBody {
  token: string;
  password: string;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as ResetPasswordBody | null;
  if (!body) return error("Corps de requête invalide", 400);

  const { valid, missing } = validateBody<ResetPasswordBody>(body, ["token", "password"]);
  if (!valid) return error(`Champs manquants: ${missing?.join(", ")}`, 422);

  if (body.password.length < 8) {
    return error("Le mot de passe doit contenir au moins 8 caractères", 422);
  }

  // In production: verify token, check expiry, hash new password, update DB, invalidate other sessions.
  return success({ reset: true }, 200, "Mot de passe réinitialisé avec succès.");
}
