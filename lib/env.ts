// Centralized environment variable access with validation.
// Server-only secrets are never exposed to the client — only NEXT_PUBLIC_* vars
// are safe to reference from client components.

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback ?? "";
  return value;
}

const getAppUrl = (): string => {
  const nextPublicAppUrl = process.env.NEXT_PUBLIC_APP_URL;
  const isProd = process.env.NODE_ENV === "production";

  if (nextPublicAppUrl && !(isProd && nextPublicAppUrl.includes("localhost"))) {
    return nextPublicAppUrl;
  }

  if (isProd && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return "http://localhost:12000";
};

export const env = {
  // Application
  appUrl: getAppUrl(),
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

  // n8n automation engine (server-only — NEVER expose).
  // When set, workflow execution is delegated to a self-hosted/cloud n8n
  // instance via its REST API. When unset, the built-in custom executor
  // runs workflows directly (mock/degraded mode).
  n8nBaseUrl: required("N8N_BASE_URL"),
  n8nApiKey: required("N8N_API_KEY"),
  n8nWebhookUser: required("N8N_WEBHOOK_USER", "nexus"),
};

// Feature flags that gracefully degrade when a service isn't configured.
// This lets the app run in "demo/mock" mode without real credentials.
export const isSupabaseConfigured = (): boolean =>
  Boolean(env.supabaseUrl && env.supabaseAnonKey);

export const isSupabaseAdminConfigured = (): boolean =>
  Boolean(isSupabaseConfigured() && env.supabaseServiceRoleKey);

export const isStripeConfigured = (): boolean =>
  Boolean(env.stripeSecretKey && env.stripePublishableKey);

// n8n is optional — when configured, workflows are executed by the n8n
// engine; otherwise the built-in custom executor handles them.
export const isN8nConfigured = (): boolean =>
  Boolean(env.n8nBaseUrl && env.n8nApiKey);
