import { NextRequest } from "next/server";
import { success, error } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { currentUser } from "@/lib/mock-data";

export async function GET(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  // ---- Supabase mode: fetch real profile ----
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const { data: session } = await supabase.auth.getUser();
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single() as unknown as { data: { id: string; full_name: string | null; email: string; avatar_url: string | null; role: string } | null };

        if (profile) {
          const { data: sub } = await supabase
            .from("subscriptions")
            .select("plan_id")
            .eq("user_id", profile.id)
            .eq("status", "active")
            .maybeSingle() as unknown as { data: { plan_id: string } | null };

          return success({
            id: profile.id,
            name: profile.full_name ?? "Utilisateur",
            email: profile.email,
            avatarUrl: profile.avatar_url,
            role: profile.role,
            plan: sub?.plan_id ?? "free",
          });
        }
      }
      // Supabase configured but no valid session — do not leak mock data.
      return error("Non authentifié", 401);
    }
  }

  // ---- Mock mode ----
  return success(currentUser);
}
