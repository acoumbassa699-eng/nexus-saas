import { NextRequest } from "next/server";
import { success, error, validateBody } from "@/lib/api";
import { isValidEmail } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

interface ForgotPasswordBody {
  email: string;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as ForgotPasswordBody | null;
  if (!body) return error("Corps de requête invalide", 400);

  const { valid } = validateBody<ForgotPasswordBody>(body, ["email"]);
  if (!valid) return error("Email requis", 422);

  if (!isValidEmail(body.email)) return error("Email invalide", 422);

  // ---- Supabase mode ----
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      await supabase.auth.resetPasswordForEmail(body.email, {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/auth/callback?next=/settings`,
      });
      // Always return success to avoid email enumeration.
    }
  }

  return success(
    { email: body.email, sent: true },
    200,
    "Si un compte existe pour cet email, un lien de réinitialisation a été envoyé."
  );
}
