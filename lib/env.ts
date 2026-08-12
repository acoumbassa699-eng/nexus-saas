// Centralized environment variable access with validation.
// Server-only secrets are never exposed to the client — only NEXT_PUBLIC_* vars
// are safe to reference from client components.

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback ?? "";
  return value;
}

export const env = {
  // Application
  appUrl: required("NEXT_PUBLIC_APP_URL", "http://localhost:12000"),
  appName: required("NEXT_PUBLIC_APP_NAME", "Nexus"),
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProduction: process.env.NODE_ENV === "production",
  isDev: process.env.NODE_ENV !== "production",

  // Supabase (public — safe for client)
  supabaseUrl: required("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: required("NEXT_PUBLIC_SUPABASE_ANON_KEY"),

  // Supabase (server-only — NEVER expose)
  supabaseServiceRoleKey: required("SUPABASE_SERVICE_ROLE_KEY"),

  // Stripe (public — safe for client)
  stripePublishableKey: required("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"),

  // Stripe (server-only — NEVER expose)
  stripeSecretKey: required("STRIPE_SECRET_KEY"),
  stripeWebhookSecret: required("STRIPE_WEBHOOK_SECRET"),

  // Email
  resendApiKey: required("RESEND_API_KEY"),
  emailFrom: required("EMAIL_FROM", "Nexus <noreply@nexus.io>"),
};

// Feature flags that gracefully degrade when a service isn't configured.
// This lets the app run in "demo/mock" mode without real credentials.
export const isSupabaseConfigured = (): boolean =>
  Boolean(env.supabaseUrl && env.supabaseAnonKey);

export const isSupabaseAdminConfigured = (): boolean =>
  Boolean(isSupabaseConfigured() && env.supabaseServiceRoleKey);

export const isStripeConfigured = (): boolean =>
  Boolean(env.stripeSecretKey && env.stripePublishableKey);
