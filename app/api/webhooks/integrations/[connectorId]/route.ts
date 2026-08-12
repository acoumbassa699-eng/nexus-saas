import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/env";
import { connectorMap } from "@/lib/connectors/registry";
import { executeWorkflow } from "@/lib/automation/executor";

// POST /api/webhooks/integrations/[connectorId]
// Generic inbound webhook that connector platforms (GitHub, Slack, etc.)
// call to fire automations. The handler:
//   1. looks up all active workflows whose trigger connector matches
//   2. resolves the event type from headers/payload
//   3. executes each matching workflow with the webhook payload
// Returns 200 immediately (fire-and-forget execution) so callers aren't blocked.
export async function POST(
  request: NextRequest,
  { params }: { params: { connectorId: string } }
) {
  const connectorId = params.connectorId;
  const connector = connectorMap[connectorId];
  if (!connector) {
    return NextResponse.json({ success: false, error: "Connecteur inconnu" }, { status: 404 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ success: true, message: "Webhook reçu (mode démo, aucune exécution)." });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ success: false, error: "Service non configuré" }, { status: 503 });
  }

  // Parse the payload (JSON, fall back to text).
  let payload: Record<string, unknown> = {};
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    try {
      payload = { raw: await request.text() };
    } catch {
      payload = {};
    }
  }

  // Derive the event type from common headers (GitHub: x-github-event,
  // Slack: type field in payload, generic: x-event-type header).
  const eventType =
    request.headers.get("x-github-event") ??
    request.headers.get("x-event-type") ??
    (typeof payload.type === "string" ? payload.type : "webhook");

  // Find active workflows triggered by this connector + event type.
  const { data: workflows } = await admin
    .from("automation_workflows")
    .select("id, user_id, trigger_event_type")
    .eq("trigger_connector_id", connectorId)
    .eq("status", "active");

  const matching = (workflows ?? []).filter((w) => !w.trigger_event_type || w.trigger_event_type === eventType);

  // Fire-and-forget: don't await each execution so the webhook responds fast.
  for (const wf of matching) {
    void (async () => {
      const { data: steps } = await admin
        .from("workflow_steps")
        .select("id, step_type, connector_id, event_type, action_type, position, config")
        .eq("workflow_id", wf.id)
        .order("position", { ascending: true });
      await executeWorkflow({
        workflowId: wf.id,
        userId: wf.user_id,
        steps: (steps ?? []) as Parameters<typeof executeWorkflow>[0]["steps"],
        triggerPayload: { ...payload, eventType, connector: connectorId },
      });
    })();
  }

  return NextResponse.json({
    success: true,
    connector: connectorId,
    eventType,
    triggeredWorkflows: matching.length,
  });
}
