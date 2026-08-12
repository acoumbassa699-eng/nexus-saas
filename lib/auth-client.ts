// Client-side auth helpers that call the API routes.
// Works in both Supabase mode and mock mode — the server route handles the
// session cookie (Supabase JWT or mock token) via Set-Cookie headers, so the
// browser session is established automatically.

export interface AuthResult {
  success: boolean;
  message?: string;
  data?: {
    userId?: string;
    email?: string;
    emailSent?: boolean;
  };
  error?: string;
}

async function postJson(url: string, body: Record<string, unknown>): Promise<AuthResult> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = (await res.json()) as AuthResult;
    if (!res.ok || !json.success) {
      return { success: false, error: json.message || json.error || "Une erreur est survenue." };
    }
    return json;
  } catch {
    return { success: false, error: "Impossible de contacter le serveur. Réessayez." };
  }
}

export async function login(email: string, password: string): Promise<AuthResult> {
  return postJson("/api/auth/login", { email, password });
}

export async function signup(name: string, email: string, password: string): Promise<AuthResult> {
  return postJson("/api/auth/signup", { name, email, password });
}

export async function forgotPassword(email: string): Promise<AuthResult> {
  return postJson("/api/auth/forgot-password", { email });
}

export async function resetPassword(token: string, password: string): Promise<AuthResult> {
  return postJson("/api/auth/reset-password", { token, password });
}

export async function verifyEmail(token: string): Promise<AuthResult> {
  return postJson("/api/auth/verify-email", { token });
}

export async function logout(): Promise<AuthResult> {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
    return { success: true };
  } catch {
    return { success: false, error: "Erreur lors de la déconnexion." };
  }
}

export async function getCurrentUser(): Promise<AuthResult & { data?: Record<string, unknown> }> {
  try {
    const res = await fetch("/api/user", { credentials: "include" });
    const json = (await res.json()) as AuthResult & { data?: Record<string, unknown> };
    return json;
  } catch {
    return { success: false };
  }
}
