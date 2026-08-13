import { NextRequest, NextResponse } from "next/server";
import { success, error, validateBody } from "@/lib/api";
import { isValidEmail } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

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

  // ---- Supabase mode ----
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: body.email,
        password: body.password,
      });

      if (authError || !data.user) {
        const code = authError?.code ?? "";
        // Email not yet confirmed — the user must act on this, so surface it.
        if (code === "email_not_confirmed") {
          return error(
            "Votre email n'est pas encore confirmé. Vérifiez votre boîte de réception pour activer votre compte.",
            403,
          );
        }
        // Too many attempts — surface the rate limit so the user waits.
        if (authError?.status === 429 || code === "over_request_rate_limit") {
          return error(
            "Trop de tentatives. Veuillez patienter quelques minutes avant de réessayer.",
            429,
          );
        }
        // Genericize only the credential/existence signal (anti-enumeration).
        if (code === "invalid_credentials" || authError?.status === 400) {
          return error("Email ou mot de passe incorrect", 401);
        }
        // Anything else is unexpected — report it as such instead of hiding it.
        return error(
          authError?.message ?? "Impossible de vous connecter pour le moment.",
          authError?.status ?? 401,
        );
      }

      return success(
        { userId: data.user.id, email: data.user.email },
        200,
        "Connexion réussie"
      );
    }
  }

  // ---- Mock mode ----
  const response = NextResponse.json(
    { success: true, data: { userId: "usr_1", email: body.email }, message: "Connexion réussie" },
    { status: 200 }
  );
  response.cookies.set("nexus-session", "mock_session_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
  return response;
}
