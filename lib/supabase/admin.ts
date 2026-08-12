import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { env, isSupabaseAdminConfigured } from "@/lib/env";

/**
 * Admin/service-role Supabase client.
 * Bypasses Row Level Security — ONLY use server-side in trusted contexts
 * (webhooks, background jobs, admin operations). Never expose to the client.
 * Returns `null` when not configured.
 */
export function createAdminClient() {
  if (!isSupabaseAdminConfigured()) {
    return null;
  }

  return createSupabaseAdmin(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export type SupabaseAdminClient = ReturnType<typeof createAdminClient>;
