import { NextRequest } from "next/server";
import { success, error } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/env";
import { executeWorkflow } from "@/lib/automation/executor";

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
  const { data: session } = (await supabase?.auth.getUser()) ?? { data: null };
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
export async function PATCH(request: NextRequest, { params }: Params) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  const body = await request.json().catch(() => null);
  if (!body) return error("Corps de requête invalide", 422);

  if (!isSupabaseConfigured()) {
    return success({ id: params.id, ...body }, 200, "Workflow mis à jour (mode démo).");
  }
  const supabase = await createClient();
  const { data: session } = (await supabase?.auth.getUser()) ?? { data: null };
  if (!session?.user) return error("Non authentifié", 401);

  const admin = createAdminClient();
  if (!admin) return error("Service non configuré", 503);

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

  // Replace steps if provided.
  if (Array.isArray(body.steps)) {
    await admin.from("workflow_steps").delete().eq("workflow_id", params.id);
    if (body.steps.length > 0) {
      await admin.from("workflow_steps").insert(
        body.steps.map((s: { stepType: string; connectorId?: string; eventType?: string; actionType?: string; config?: Record<string, unknown>; position?: number }, i: number) => ({
          workflow_id: params.id,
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
  const { data: session } = (await supabase?.auth.getUser()) ?? { data: null };
  if (!session?.user) return error("Non authentifié", 401);

  const admin = createAdminClient();
  if (!admin) return error("Service non configuré", 503);

  const { error: dbError } = await admin
    .from("automation_workflows")
    .delete()
    .eq("id", params.id)
    .eq("user_id", session.user.id);
  if (dbError) return error("Échec de la suppression", 500);

  return success({ id: params.id }, 200, "Workflow supprimé.");
}

// POST /api/automations/[id] — manually trigger/test a workflow.
export async function POST(request: NextRequest, { params }: Params) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  const body = await request.json().catch(() => ({}));
  const payload = body?.payload ?? {};

  if (!isSupabaseConfigured()) {
    return success({ status: "success", durationMs: 42, logs: [{ level: "info", message: "Exécution simulée (mode démo)." }] }, 200, "Workflow exécuté (mode démo).");
  }
  const supabase = await createClient();
  const { data: session } = (await supabase?.auth.getUser()) ?? { data: null };
  if (!session?.user) return error("Non authentifié", 401);

  const admin = createAdminClient();
  if (!admin) return error("Service non configuré", 503);

  // Verify ownership.
  const { data: workflow } = await admin
    .from("automation_workflows")
    .select("id, user_id")
    .eq("id", params.id)
    .single();
  if (!workflow || workflow.user_id !== session.user.id) return error("Workflow introuvable", 404);

  const { data: steps } = await admin
    .from("workflow_steps")
    .select("id, step_type, connector_id, event_type, action_type, position, config")
    .eq("workflow_id", params.id)
    .order("position", { ascending: true });

  const result = await executeWorkflow({
    workflowId: params.id,
    userId: user.id,
    steps: (steps ?? []) as Parameters<typeof executeWorkflow>[0]["steps"],
    triggerPayload: payload,
  });

  return success(result, 200, "Workflow exécuté.");
}
