import { NextRequest } from "next/server";
import { success, error, validateBody } from "@/lib/api";

interface VerifyEmailBody {
  token: string;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as VerifyEmailBody | null;
  if (!body) return error("Corps de requête invalide", 400);

  const { valid } = validateBody<VerifyEmailBody>(body, ["token"]);
  if (!valid) return error("Token de vérification requis", 422);

  // In production: verify token, mark email as verified, delete the token.
  return success({ verified: true }, 200, "Email vérifié avec succès.");
}
