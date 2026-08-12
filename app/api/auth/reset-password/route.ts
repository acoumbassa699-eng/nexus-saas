import { NextRequest } from "next/server";
import { success, error, validateBody } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

interface ResetPasswordBody {
  password: string;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as ResetPasswordBody | null;
  if (!body) return error("Corps de requête invalide", 400);

  const { valid } = validateBody<ResetPasswordBody>(body, ["password"]);
  if (!valid) return error("Mot de passe requis", 422);

  if (body.password.length < 8) {
    return error("Le mot de passe doit contenir au moins 8 caractères", 422);
  }

  // ---- Supabase mode ----
  // After clicking the reset link, the user lands with a valid session and
  // can call updateUser to set a new password.
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const { error: updateError } = await supabase.auth.updateUser({
        password: body.password,
      });
      if (updateError) return error(updateError.message, 400);
    }
  }

  return success({ reset: true }, 200, "Mot de passe réinitialisé avec succès.");
}
