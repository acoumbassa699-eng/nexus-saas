import { NextRequest } from "next/server";
import { success, error, validateBody } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";
import { env, isSupabaseConfigured } from "@/lib/env";

interface OAuthBody {
  provider: "google" | "github" | "gitlab" | "azure" | "apple";
}

const VALID_PROVIDERS = ["google", "github", "gitlab", "azure", "apple"];

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as OAuthBody | null;
  if (!body) return error("Corps de requête invalide", 400);

  const { valid } = validateBody<OAuthBody>(body, ["provider"]);
  if (!valid) return error("provider requis", 422);

  if (!VALID_PROVIDERS.includes(body.provider)) {
    return error("Fournisseur OAuth invalide", 422);
  }

  if (!isSupabaseConfigured()) {
    // Mock mode — client will navigate directly to the dashboard.
    return success({ url: null, mock: true });
  }

  const supabase = await createClient();
  if (!supabase) {
    return success({ url: null, mock: true });
  }

  const redirectTo = `${env.appUrl}/auth/callback?next=${encodeURIComponent("/app/dashboard")}`;

  const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
    provider: body.provider,
    options: { redirectTo },
  });

  if (oauthError) return error(oauthError.message, 400);

  return success({ url: data.url, mock: false });
}
