import { NextRequest } from "next/server";
import { success, error } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured, isN8nConfigured } from "@/lib/env";
import { withinLimit } from "@/lib/permissions";
import {
  bumpExecutionRun,
  getAutomationUsage,
} from "@/lib/automation/quota";
import { runWorkflowViaEngine } from "@/lib/automation/engine";
import {
  activateWorkflow as activateN8nWorkflow,
  deactivateWorkflow as deactivateN8nWorkflow,
  updateWorkflow as updateN8nWorkflow,
  deleteWorkflow as deleteN8nWorkflow,
  translateToN8n,
} from "@/lib/n8n";
import type { WorkflowStep } from "@/types/integrations";

interface Params {
  params: { id: string };
}

// GET /api/automations/[id] — fetch a single workflow with its steps.
export async function GET(request: NextRequest, { params }: Params) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  if (!isSupabaseConfigured()) {
    return success({ id: params.id, name: "Workflow (mode démo)" });
  }
  const supabase = await createClient();
  const { data: session } = (await supabase?.auth.getUser()) ?? {
    data: null,
  };
  if (!session?.user) return error("Non authentifié", 401);

  const { data: workflow } = await supabase!
    .from("automation_workflows")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", session.user.id)
    .single();
  if (!workflow) return error("Workflow introuvable", 404);

  const { data: steps } = await supabase!
    .from("workflow_steps")
    .select("*")
    .eq("workflow_id", params.id)
    .order("position", { ascending: true });

  return success({ ...workflow, steps: steps ?? [] });
}

// PATCH /api/automations/[id] — update a workflow (status, name, steps).
// When n8n is configured, status active/paused syncs to n8n activate/deactivate
// and step changes push an updated workflow to n8n.
export async function PATCH(request: NextRequest, { params }: Params) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  const body = await request.json().catch(() => null);
  if (!body) return error("Corps de requête invalide", 422);

  if (!isSupabaseConfigured()) {
    return success({ id: params.id, ...body }, 200, "Workflow mis à jour (mode démo).");
  }
  const supabase = await createClient();
  const { data: session } = (await supabase?.auth.getUser()) ?? {
    data: null,
  };
  if (!session?.user) return error("Non authentifié", 401);

  const admin = createAdminClient();
  if (!admin) return error("Service non configuré", 503);

  // Fetch the existing row to know the n8n id + current status.
  const { data: existing } = (await admin
    .from("automation_workflows")
    .select("id, user_id, n8n_workflow_id, status, name")
    .eq("id", params.id)
    .single()) as unknown as {
    data: {
      id: string;
      user_id: string;
      n8n_workflow_id: string | null;
      status: string;
      name: string;
    } | null;
  };
  if (!existing || existing.user_id !== session.user.id)
    return error("Workflow introuvable", 404);

  const updates: Record<string, unknown> = {};
  if (body.name) updates.name = body.name;
  if (body.description !== undefined) updates.description = body.description;
  if (body.status) updates.status = body.status;
  if (body.triggerConnectorId !== undefined) updates.trigger_connector_id = body.triggerConnectorId;
  if (body.triggerEventType !== undefined) updates.trigger_event_type = body.triggerEventType;
  if (body.config) updates.config = body.config;

  const { error: dbError } = await admin
    .from("automation_workflows")
    .update(updates)
    .eq("id", params.id)
    .eq("user_id", session.user.id);
  if (dbError) return error("Échec de la mise à jour", 500);

  // Replace steps if provided and push the update to n8n.
  let normalizedSteps: WorkflowStep[] | null = null;
  if (Array.isArray(body.steps)) {
    await admin.from("workflow_steps").delete().eq("workflow_id", params.id);
    if (body.steps.length > 0) {
      const built: WorkflowStep[] = body.steps.map(
        (s: Omit<WorkflowStep, "id" | "workflowId">, i: number) => ({
          id: `step_${Date.now()}_${i}`,
          workflowId: params.id,
          stepType: s.stepType,
          connectorId: s.connectorId ?? null,
          eventType: s.eventType ?? null,
          actionType: s.actionType ?? null,
          position: s.position ?? i,
          config: s.config ?? {},
        })
      );
      normalizedSteps = built;
      await admin.from("workflow_steps").insert(
        built.map((s) => ({
          workflow_id: params.id,
          user_id: session.user.id,
          step_type: s.stepType,
          connector_id: s.connectorId ?? null,
          event_type: s.eventType ?? null,
          action_type: s.actionType ?? null,
          position: s.position,
          config: s.config ?? {},
        }))
      );
    }
  }

  // Sync to n8n when configured.
  if (isN8nConfigured() && existing.n8n_workflow_id) {
    if (normalizedSteps && normalizedSteps.length > 0) {
      const stepsForN8n = normalizedSteps;
      const n8nBody = translateToN8n(body.name ?? existing.name, stepsForN8n);
      await updateN8nWorkflow(existing.n8n_workflow_id, n8nBody);
    }
    if (body.status === "active") {
      await activateN8nWorkflow(existing.n8n_workflow_id);
    } else if (body.status === "paused" || body.status === "archived") {
      await deactivateN8nWorkflow(existing.n8n_workflow_id);
    }
  }
  return success({ id: params.id }, 200, "Workflow mis à jour.");
}

// DELETE /api/automations/[id] — delete a workflow (cascades steps + runs).
export async function DELETE(request: NextRequest, { params }: Params) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  if (!isSupabaseConfigured()) {
    return success({ id: params.id }, 200, "Workflow supprimé (mode démo).");
  }
  const supabase = await createClient();
  const { data: session } = (await supabase?.auth.getUser()) ?? {
    data: null,
  };
  if (!session?.user) return error("Non authentifié", 401);

  const admin = createAdminClient();
  if (!admin) return error("Service non configuré", 503);

  // Fetch n8n id before deletion so we can clean up the n8n counterpart too.
  const { data: existing } = (await admin
    .from("automation_workflows")
    .select("id, user_id, n8n_workflow_id")
    .eq("id", params.id)
    .single()) as unknown as {
    data: {
      id: string;
      user_id: string;
      n8n_workflow_id: string | null;
    } | null;
  };
  if (!existing || existing.user_id !== session.user.id)
    return error("Workflow introuvable", 404);

  const { error: dbError } = await admin
    .from("automation_workflows")
    .delete()
    .eq("id", params.id)
    .eq("user_id", session.user.id);
  if (dbError) return error("Échec de la suppression", 500);

  // Best-effort cleanup in n8n.
  if (isN8nConfigured() && existing.n8n_workflow_id) {
    await deleteN8nWorkflow(existing.n8n_workflow_id);
  }

  return success({ id: params.id }, 200, "Workflow supprimé.");
}

// POST /api/automations/[id] — manually trigger/test a workflow via the engine.
export async function POST(request: NextRequest, { params }: Params) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  const body = await request.json().catch(() => ({}));
  const payload = body?.payload ?? {};

  if (!isSupabaseConfigured()) {
    return success(
      {
        status: "success",
        durationMs: 42,
        logs: [
          { level: "info", message: "Exécution simulée (mode démo)." },
        ],
      },
      200,
      "Workflow exécuté (mode démo)."
    );
  }
  const supabase = await createClient();
  const { data: session } = (await supabase?.auth.getUser()) ?? {
    data: null,
  };
  if (!session?.user) return error("Non authentifié", 401);

  const admin = createAdminClient();
  if (!admin) return error("Service non configuré", 503);

  // Quota check: ensure the plan allows one more execution this month.
  const plan = (user.plan as "free" | "pro" | "business" | "enterprise") ?? "free";
  const usage = await getAutomationUsage(session.user.id);
  if (!withinLimit(plan, "automationExecutions", usage.executionsRun)) {
    return error(
      "Limite d'exécutions atteinte pour ce mois-ci. Passez à un plan supérieur.",
      402
    );
  }

  // Verify ownership + fetch n8n id.
  const { data: workflow } = (await admin
    .from("automation_workflows")
    .select("id, user_id, n8n_workflow_id")
    .eq("id", params.id)
    .single()) as unknown as {
    data: {
      id: string;
      user_id: string;
      n8n_workflow_id: string | null;
    } | null;
  };
  if (!workflow || workflow.user_id !== session.user.id)
    return error("Workflow introuvable", 404);

  const { data: steps } = (await admin
    .from("workflow_steps")
    .select("id, step_type, connector_id, event_type, action_type, position, config")
    .eq("workflow_id", params.id)
    .order("position", { ascending: true })) as unknown as {
    data: {
      id: string;
      step_type: string;
      connector_id: string | null;
      event_type: string | null;
      action_type: string | null;
      position: number;
      config: Record<string, unknown>;
    }[] | null;
  };

  const result = await runWorkflowViaEngine({
    workflowId: params.id,
    userId: session.user.id,
    steps: (steps ?? []) as Parameters<typeof runWorkflowViaEngine>[0]["steps"],
    n8nWorkflowId: workflow.n8n_workflow_id,
    triggerPayload: payload,
  });

  await bumpExecutionRun(session.user.id);

  return success(result, 200, "Workflow exécuté.");
}
