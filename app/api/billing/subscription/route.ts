import { NextRequest } from "next/server";
import { success } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { currentUser } from "@/lib/mock-data";
import { getPermissions } from "@/lib/permissions";

export async function GET(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  // ---- Supabase mode: fetch real subscription from DB ----
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const { data: session } = await supabase.auth.getUser();
      if (session?.user) {
        const { data: subscription } = await supabase
          .from("subscriptions")
          .select("*")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .single() as unknown as { data: { plan: string } | null };

        const { data: payments } = await supabase
          .from("payments")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(20) as unknown as { data: unknown[] | null };

        const { data: invoices } = await supabase
          .from("invoices")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(20) as unknown as { data: unknown[] | null };

        const planId = (subscription?.plan ?? "free") as Parameters<typeof getPermissions>[0];
        return success({
          subscription,
          payments: payments ?? [],
          invoices: invoices ?? [],
          permissions: getPermissions(planId),
        });
      }
    }
  }

  // ---- Mock mode ----
  const planId = user.plan as Parameters<typeof getPermissions>[0];
  return success({
    subscription: {
      plan: user.plan,
      status: "active",
      billing_cycle: "monthly",
      current_period_end: new Date(Date.now() + 30 * 86400000).toISOString(),
    },
    payments: [],
    invoices: [],
    permissions: getPermissions(planId),
  });
}
