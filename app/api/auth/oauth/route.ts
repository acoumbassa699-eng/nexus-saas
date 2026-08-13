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
  if (!body) {
    console.error("[OAuth Route] Corps de requête JSON manquant ou invalide.");
    return error("Corps de requête invalide", 400);
  }

  const { valid } = validateBody<OAuthBody>(body, ["provider"]);
  if (!valid) {
    console.error("[OAuth Route] Propriété 'provider' manquante dans le corps de la requête.");
    return error("provider requis", 422);
  }

  if (!VALID_PROVIDERS.includes(body.provider)) {
    console.error(`[OAuth Route] Fournisseur OAuth invalide ou non supporté : ${body.provider}`);
    return error("Fournisseur OAuth invalide", 422);
  }

  if (!isSupabaseConfigured()) {
    console.warn("[OAuth Route] Supabase n'est pas configuré. Mode mock activé.");
    // Mock mode — client will navigate directly to the dashboard.
    return success({ url: null, mock: true });
  }

  const supabase = await createClient();
  if (!supabase) {
    console.error("[OAuth Route] Supabase est configuré mais l'initialisation du client a échoué.");
    return error("Erreur d'initialisation du client d'authentification", 500);
  }

  // Prevent dynamic localhost fallback in production, or check and use dynamic base url
  let baseUrl = env.appUrl;
  if (env.isProduction && (baseUrl.includes("localhost") || !baseUrl)) {
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    const proto = request.headers.get("x-forwarded-proto") || "https";
    if (host) {
      baseUrl = `${proto}://${host}`;
      console.log(`[OAuth Route] Utilisation de l'URL dynamique dérivée des en-têtes : ${baseUrl}`);
    } else if (process.env.VERCEL_URL) {
      baseUrl = `https://${process.env.VERCEL_URL}`;
      console.log(`[OAuth Route] Utilisation de l'URL dynamique VERCEL_URL : ${baseUrl}`);
    } else {
      console.warn("[OAuth Route] Impossible de déterminer une URL de production non-localhost. Fallback sur env.appUrl.");
    }
  }

  // Prefer the v0 redirect proxy when available so the OAuth callback reaches
  // this preview; otherwise fall back to the derived base URL.
  const redirectTo =
    process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
    `${baseUrl}/auth/callback?next=${encodeURIComponent("/app/dashboard")}`;
  console.log(`[OAuth Route] Redirection configurée vers : ${redirectTo}`);

  try {
    const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: body.provider,
      options: { redirectTo },
    });

    if (oauthError) {
      console.error(`[OAuth Route] Erreur Supabase signInWithOAuth pour ${body.provider} :`, oauthError.message);
      return error(oauthError.message, 400);
    }

    if (!data?.url) {
      console.error(`[OAuth Route] Aucune URL de redirection retournée par Supabase pour ${body.provider}.`);
      return error("Échec de la génération de l'URL de redirection OAuth", 500);
    }

    console.log(`[OAuth Route] URL de redirection générée avec succès pour ${body.provider} : ${data.url}`);
    return success({ url: data.url, mock: false });
  } catch (err: any) {
    console.error(`[OAuth Route] Exception inattendue lors de l'appel signInWithOAuth pour ${body.provider} :`, err);
    return error(err?.message || "Erreur de redirection OAuth", 500);
  }
}
