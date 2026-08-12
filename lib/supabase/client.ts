"use client";

import { createBrowserClient } from "@supabase/ssr";
import { env, isSupabaseConfigured } from "@/lib/env";

export const isSupabaseBrowserEnabled = isSupabaseConfigured;

/**
 * Browser-side Supabase client.
 * Safe to use in Client Components for auth, realtime, and queries.
 * Returns `null` when Supabase is not configured (mock mode).
 */
export function createBrowserClientSafe() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  return createBrowserClient(env.supabaseUrl, env.supabaseAnonKey);
}

/** Singleton browser client (created lazily on first use). */
let browserClient: ReturnType<typeof createBrowserClientSafe> = null;

export function getBrowserClient() {
  if (!browserClient) {
    browserClient = createBrowserClientSafe();
  }
  return browserClient;
}
