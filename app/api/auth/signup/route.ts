import { NextRequest } from "next/server";
import { success, error, validateBody } from "@/lib/api";
import { isValidEmail } from "@/lib/utils";

interface SignupBody {
  name: string;
  email: string;
  password: string;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as SignupBody | null;
  if (!body) return error("Corps de requête invalide", 400);

  const { valid, missing } = validateBody<SignupBody>(body, ["name", "email", "password"]);
  if (!valid) return error(`Champs manquants: ${missing?.join(", ")}`, 422);

  if (!isValidEmail(body.email)) return error("Email invalide", 422);
  if (body.password.length < 8) {
    return error("Le mot de passe doit contenir au moins 8 caractères", 422);
  }

  // In production: hash password with bcrypt, create user in DB, send verification email.
  return success(
    { userId: "usr_new", email: body.email, emailSent: true },
    201,
    "Compte créé. Vérifiez votre email pour activer votre compte."
  );
}
