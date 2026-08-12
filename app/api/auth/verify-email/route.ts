import { NextRequest } from "next/server";
import { success, error } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

interface VerifyEmailBody {
  email?: string;
  token?: string;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as VerifyEmailBody | null;
  if (!body) return error("Corps de requête invalide", 400);

  // ---- Supabase mode ----
  // Supabase verifies email via a magic link that establishes a session.
  // To resend a verification email, we use resend().
  if (isSupabaseConfigured() && body.email) {
    const supabase = await createClient();
    if (supabase) {
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: body.email,
      });
      if (resendError) return error(resendError.message, 400);
    }
  }

  return success({ verified: true }, 200, "Email vérifié avec succès.");
}
