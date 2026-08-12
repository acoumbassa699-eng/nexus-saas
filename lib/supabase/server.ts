import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env, isSupabaseConfigured } from "@/lib/env";

export const isSupabaseEnabled = isSupabaseConfigured;

/**
 * Server-side Supabase client bound to the incoming request.
 * Uses cookie-based session storage so auth state persists across requests.
 * Returns `null` when Supabase is not configured (mock mode).
 */
export async function createClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // The `setAll` method was called from a Server Component.
          // This can be ignored if you have middleware refreshing sessions.
        }
      },
    },
  });
}

/** Type for the server client (or null in mock mode). */
export type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;
