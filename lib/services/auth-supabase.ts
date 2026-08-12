// Supabase authentication service.
// Server-side auth operations using the request-bound Supabase client.
// All functions gracefully degrade to mock mode when Supabase isn't configured.

import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient, isSupabaseEnabled } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import { currentUser } from "@/lib/mock-data";
import type { Profile } from "@/types/database";

export type AuthProvider = "google" | "github" | "gitlab" | "azure" | "apple";

export interface AuthSession {
  user: User | null;
  profile: Profile | null;
}

/** Redirect to Supabase OAuth consent for the given provider. */
export async function signInWithOAuth(provider: AuthProvider, redirectPath = "/app/dashboard") {
  const supabase = await createClient();
  if (!supabase) {
    // Mock mode — go straight to dashboard.
    redirect(redirectPath);
    return;
  }

  const redirectTo = `${env.appUrl}/auth/callback?next=${encodeURIComponent(redirectPath)}`;
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo },
  });

  if (error) throw new Error(error.message);
  if (data?.url) redirect(data.url);
}

/** Sign up with email + password. */
export async function signUpWithEmail(email: string, password: string, fullName?: string) {
  const supabase = await createClient();
  if (!supabase) {
    return { user: null, error: null, mockMode: true as const };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, name: fullName } },
  });

  return { user: data.user, error, mockMode: false as const };
}

/** Sign in with email + password. */
export async function signInWithEmail(email: string, password: string) {
  const supabase = await createClient();
  if (!supabase) {
    return { user: null, error: null, mockMode: true as const };
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { user: data.user, error, mockMode: false as const };
}

/** Sign out the current user. */
export async function signOut() {
  const supabase = await createClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}

/** Send a password reset email. */
export async function resetPasswordForEmail(email: string) {
  const supabase = await createClient();
  if (!supabase) return { error: null, mockMode: true as const };

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${env.appUrl}/auth/callback?next=/settings`,
  });
  return { error, mockMode: false as const };
}

/** Update the current user's password (after reset flow). */
export async function updatePassword(newPassword: string) {
  const supabase = await createClient();
  if (!supabase) return { error: null, mockMode: true as const };

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  return { error, mockMode: false as const };
}

/** Resend the email verification link. */
export async function resendEmailVerification(email: string) {
  const supabase = await createClient();
  if (!supabase) return { error: null, mockMode: true as const };

  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
  });
  return { error, mockMode: false as const };
}

/**
 * Get the current authenticated session + profile.
 * Returns a mock user when Supabase isn't configured (demo mode).
 */
export async function getSession(): Promise<AuthSession> {
  const supabase = await createClient();
  if (!supabase) {
    return {
      user: {
        id: "mock-user",
        email: currentUser.email,
        aud: "authenticated",
        app_metadata: {},
        user_metadata: { full_name: currentUser.name },
        created_at: new Date().toISOString(),
      } as unknown as User,
      profile: {
        id: "mock-user",
        email: currentUser.email,
        full_name: currentUser.name,
        avatar_url: currentUser.avatarUrl ?? null,
        role: "owner",
        email_verified: true,
        two_factor_enabled: true,
        preferences: null,
        bio: null,
        location: null,
        company: null,
        website: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { user: null, profile: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return { user, profile };
}

/**
 * Require an authenticated user. Redirects to /login when none found.
 * Use in server components / layouts for protected pages.
 */
export async function requireUser(redirectTo?: string): Promise<NonNullable<AuthSession["user"]>> {
  const { user } = await getSession();
  if (!user) {
    const loginUrl = new URL("/login", env.appUrl);
    if (redirectTo) loginUrl.searchParams.set("callbackUrl", redirectTo);
    redirect(loginUrl.toString());
  }
  return user!;
}

export const isAuthEnabled = isSupabaseEnabled;
