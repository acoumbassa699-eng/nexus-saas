import { NextRequest } from "next/server";
import { success, error } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { mockRuns } from "@/lib/integrations-mock-data";

interface Params {
  params: { id: string };
}

// GET /api/automations/[id]/runs — execution history for a workflow.
export async function GET(request: NextRequest, { params }: Params) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const { data: session } = await supabase.auth.getUser();
      if (session?.user) {
        const { data: runs } = await supabase
          .from("workflow_runs")
          .select("*")
          .eq("workflow_id", params.id)
          .eq("user_id", session.user.id)
          .order("started_at", { ascending: false })
          .limit(50) as unknown as { data: unknown[] | null };
        if (runs && runs.length > 0) return success({ runs });
      }
    }
  }

  return success({ runs: mockRuns.filter((r) => r.workflowId === params.id) });
}
