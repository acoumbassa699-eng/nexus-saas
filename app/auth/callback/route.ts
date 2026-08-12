import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { env, isSupabaseConfigured } from "@/lib/env";

// OAuth callback handler.
// Supabase redirects here with a code after the user consents on Google/GitHub.
// We exchange the code for a session, then redirect to the `next` param.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/app/dashboard";

  // Prevent dynamic localhost fallback in production, or check and use dynamic base url
  let baseUrl = env.appUrl;
  if (env.isProduction && (baseUrl.includes("localhost") || !baseUrl)) {
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    const proto = request.headers.get("x-forwarded-proto") || "https";
    if (host) {
      baseUrl = `${proto}://${host}`;
      console.log(`[Auth Callback] Utilisation de l'URL dynamique dérivée des en-têtes : ${baseUrl}`);
    } else if (process.env.VERCEL_URL) {
      baseUrl = `https://${process.env.VERCEL_URL}`;
      console.log(`[Auth Callback] Utilisation de l'URL dynamique VERCEL_URL : ${baseUrl}`);
    } else {
      console.warn("[Auth Callback] Impossible de déterminer une URL de production non-localhost. Fallback sur env.appUrl.");
    }
  }

  if (!isSupabaseConfigured()) {
    console.warn("[Auth Callback] Supabase n'est pas configuré. Redirection directe (mode mock).");
    try {
      return NextResponse.redirect(`${baseUrl}${next}`);
    } catch (redirectError) {
      console.error("[Auth Callback] Échec de la redirection (Supabase non configuré) :", redirectError);
      return new Response("Erreur de redirection", { status: 500 });
    }
  }

  let response;
  try {
    response = NextResponse.redirect(`${baseUrl}${next}`);
  } catch (redirectError) {
    console.error("[Auth Callback] Échec de l'initialisation de NextResponse.redirect :", redirectError);
    return new Response("Erreur d'initialisation de la redirection", { status: 500 });
  }

  const supabase = createServerClient(
    env.supabaseUrl,
    env.supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, options);
            });
          } catch (cookieError) {
            console.error("[Auth Callback] Erreur lors de la définition des cookies :", cookieError);
          }
        },
      },
    }
  );

  if (code) {
    console.log("[Auth Callback] Échange du code d'autorisation contre une session Supabase...");
    try {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        console.error("[Auth Callback] Erreur lors de l'échange du code contre une session Supabase :", error.message);
        try {
          return NextResponse.redirect(
            `${baseUrl}/login?error=${encodeURIComponent(error.message)}`
          );
        } catch (redirectError) {
          console.error("[Auth Callback] Échec de la redirection d'erreur vers /login :", redirectError);
          return new Response(`Erreur d'échange de code : ${error.message}`, { status: 400 });
        }
      }
      console.log("[Auth Callback] Échange de code réussi. Session utilisateur créée avec succès.");
    } catch (err: any) {
      console.error("[Auth Callback] Exception inattendue lors de l'échange de code :", err);
      try {
        return NextResponse.redirect(
          `${baseUrl}/login?error=${encodeURIComponent(err?.message || "Une erreur inattendue est survenue.")}`
        );
      } catch (redirectError) {
        return new Response("Exception lors de l'échange de code", { status: 500 });
      }
    }
  } else {
    console.warn("[Auth Callback] Aucun code d'autorisation reçu dans l'URL.");
  }

  try {
    console.log(`[Auth Callback] Redirection vers : ${baseUrl}${next}`);
    return response;
  } catch (redirectError) {
    console.error("[Auth Callback] Échec final de la redirection :", redirectError);
    return new Response("Erreur de redirection finale", { status: 500 });
  }
}
