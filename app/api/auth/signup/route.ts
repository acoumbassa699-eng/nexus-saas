import { NextRequest, NextResponse } from "next/server";
import { success, error, validateBody } from "@/lib/api";
import { isValidEmail } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import { env, isSupabaseConfigured } from "@/lib/env";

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

  // ---- Supabase mode ----
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      // Route the confirmation link through the v0 redirect proxy so the
      // emailed link reaches this preview / deployment and lands on /auth/callback.
      const emailRedirectTo =
        process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
        `${env.appUrl}/auth/callback`;

      const { data, error: authError } = await supabase.auth.signUp({
        email: body.email,
        password: body.password,
        options: {
          data: { full_name: body.name },
          emailRedirectTo,
        },
      });

      if (authError) {
        // Pass through actionable signals (weak password, rate limits, already
        // registered) so the user knows what to fix.
        return error(authError.message, authError.status ?? 400);
      }

      const emailSent = !data.session;
      return success(
        { userId: data.user?.id, email: body.email, emailSent },
        201,
        emailSent
          ? "Compte créé. Vérifiez votre email pour activer votre compte."
          : "Compte créé avec succès."
      );
    }
  }

  // ---- Mock mode ----
  return success(
    { userId: "usr_new", email: body.email, emailSent: true },
    201,
    "Compte créé. Vérifiez votre email pour activer votre compte."
  );
}
