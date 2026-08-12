import { NextRequest } from "next/server";
import { success, error } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured, isN8nConfigured } from "@/lib/env";
import { mockWorkflows } from "@/lib/integrations-mock-data";
import { withinLimit } from "@/lib/permissions";
import { bumpWorkflowCreated, getAutomationUsage } from "@/lib/automation/quota";
import { createWorkflow as createN8nWorkflow, translateToN8n } from "@/lib/n8n";
import type { AutomationWorkflow, WorkflowStep } from "@/types/integrations";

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
          .order("created_at", { ascending: false }) as unknown as {
            data: AutomationWorkflow[] | null;
          };

        const { data: steps } = await supabase
          .from("workflow_steps")
          .select("*")
          .order("position", { ascending: true }) as unknown as {
          data: WorkflowStep[] | null;
        };

        if (workflows) {
          const stepsByWorkflow = new Map<string, WorkflowStep[]>();
          for (const s of steps ?? []) {
            const arr = stepsByWorkflow.get(s.workflowId) ?? [];
            arr.push(s);
            stepsByWorkflow.set(s.workflowId, arr);
          }
          const withSteps = workflows.map((w) => ({
            ...w,
            steps: stepsByWorkflow.get(w.id) ?? [],
          }));
          if (withSteps.length > 0) return success({ workflows: withSteps });
        }
      }
    }
  }

  return success({ workflows: mockWorkflows });
}

// POST /api/automations — create a new workflow (synced to n8n when configured).
export async function POST(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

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
  const { data: session } = (await supabase?.auth.getUser()) ?? {
    data: null,
  };
  if (!session?.user) return error("Non authentifié", 401);

  // Quota check: ensure the user's plan allows one more workflow.
  const plan = (user.plan as "free" | "pro" | "business" | "enterprise") ?? "free";
  const usage = await getAutomationUsage(session.user.id);
  if (!withinLimit(plan, "automationWorkflows", usage.workflowsCreated)) {
    return error(
      "Limite d'automatisations atteinte pour votre abonnement. Passez à un plan supérieur.",
      402
    );
  }

  const admin = createAdminClient();
  if (!admin) return error("Service non configuré", 503);

  // Normalize incoming steps into our WorkflowStep shape.
  const incomingSteps: Omit<WorkflowStep, "id" | "workflowId">[] = Array.isArray(
    body.steps
  )
    ? body.steps.map(
        (s: Omit<WorkflowStep, "id" | "workflowId">, i: number) => ({
          stepType: s.stepType,
          connectorId: s.connectorId ?? null,
          eventType: s.eventType ?? null,
          actionType: s.actionType ?? null,
          position: s.position ?? i,
          config: s.config ?? {},
        })
      )
    : [];

  // If n8n is configured, create the n8n counterpart and store its id so
  // the engine can dispatch future runs to n8n.
  let n8nWorkflowId: string | null = null;
  if (isN8nConfigured() && incomingSteps.length > 0) {
    const n8nBody = translateToN8n(body.name, incomingSteps as WorkflowStep[]);
    const created = await createN8nWorkflow(n8nBody);
    if (created) n8nWorkflowId = created.id;
    // Failure is non-fatal: the workflow still runs via the built-in engine.
  }

  const { data, error: dbError } = await admin
    .from("automation_workflows")
    .insert({
      user_id: session.user.id,
      name: body.name,
      description: body.description ?? null,
      status: body.status ?? "draft",
      trigger_connector_id: body.triggerConnectorId ?? null,
      trigger_event_type: body.triggerEventType ?? null,
      config: body.config ?? {},
      n8n_workflow_id: n8nWorkflowId,
    })
    .select("*")
    .single();

  if (dbError) return error("Échec de la création du workflow", 500);

  // Persist steps if provided.
  if (incomingSteps.length > 0) {
    await admin.from("workflow_steps").insert(
      incomingSteps.map((s, i: number) => ({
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

  await bumpWorkflowCreated(session.user.id);

  return success(data, 201, "Workflow créé avec succès.");
}
