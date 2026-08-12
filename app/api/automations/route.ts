import { NextRequest } from "next/server";
import { success, error } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { mockWorkflows } from "@/lib/integrations-mock-data";
import type { AutomationWorkflow } from "@/types/integrations";

// GET /api/automations — list the user's workflows.
export async function GET(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const { data: session } = await supabase.auth.getUser();
      if (session?.user) {
        const { data: workflows } = await supabase
          .from("automation_workflows")
          .select("*")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: false }) as unknown as { data: AutomationWorkflow[] | null };

        const { data: steps } = await supabase
          .from("workflow_steps")
          .select("*")
          .order("position", { ascending: true }) as unknown as { data: AutomationWorkflow["steps"] | null };

        if (workflows) {
          const stepsByWorkflow = new Map<string, AutomationWorkflow["steps"]>();
          for (const s of steps ?? []) {
            const arr = stepsByWorkflow.get(s.workflowId) ?? [];
            arr.push(s);
            stepsByWorkflow.set(s.workflowId, arr);
          }
          const withSteps = workflows.map((w) => ({ ...w, steps: stepsByWorkflow.get(w.id) ?? [] }));
          if (withSteps.length > 0) return success({ workflows: withSteps });
        }
      }
    }
  }

  return success({ workflows: mockWorkflows });
}

// POST /api/automations — create a new workflow.
export async function POST(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  const body = await request.json().catch(() => null);
  if (!body?.name) return error("Le nom du workflow est requis", 422);

  if (!isSupabaseConfigured()) {
    return success(
      { id: `wf_${Date.now()}`, name: body.name, status: "draft", runCount: 0 },
      201,
      "Workflow créé (mode démo)."
    );
  }

  const supabase = await createClient();
  const { data: session } = (await supabase?.auth.getUser()) ?? { data: null };
  if (!session?.user) return error("Non authentifié", 401);

  const admin = (await import("@/lib/supabase/admin")).createAdminClient();
  if (!admin) return error("Service non configuré", 503);

  const { data, error: dbError } = await admin.from("automation_workflows").insert({
    user_id: session.user.id,
    name: body.name,
    description: body.description ?? null,
    status: body.status ?? "draft",
    trigger_connector_id: body.triggerConnectorId ?? null,
    trigger_event_type: body.triggerEventType ?? null,
    config: body.config ?? {},
  }).select("*").single();

  if (dbError) return error("Échec de la création du workflow", 500);

  // Persist steps if provided.
  if (Array.isArray(body.steps) && body.steps.length > 0) {
    await admin.from("workflow_steps").insert(
      body.steps.map((s: { stepType: string; connectorId?: string; eventType?: string; actionType?: string; config?: Record<string, unknown>; position?: number }, i: number) => ({
        workflow_id: data.id,
        user_id: session.user.id,
        step_type: s.stepType,
        connector_id: s.connectorId ?? null,
        event_type: s.eventType ?? null,
        action_type: s.actionType ?? null,
        position: s.position ?? i,
        config: s.config ?? {},
      }))
    );
  }

  return success(data, 201, "Workflow créé avec succès.");
}
