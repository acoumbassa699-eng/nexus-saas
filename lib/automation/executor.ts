import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { connectorMap } from "@/lib/connectors/registry";
import {
  type ExecutionContext,
  type ExecutionResult,
  type WorkflowStepConfig,
  evaluateCondition,
} from "./types";
import type { LogLevel, RunStatus } from "@/types/integrations";

type StepRow = {
  id: string;
  step_type: string;
  connector_id: string | null;
  event_type: string | null;
  action_type: string | null;
  position: number;
  config: Record<string, unknown>;
};

interface LogEntry {
  level: LogLevel;
  message: string;
  payload?: Record<string, unknown>;
}

function now(): number {
  return Date.now();
}

/**
 * Execute a single workflow run end-to-end:
 *   trigger payload -> ordered steps -> logs persisted.
 * Steps are processed in position order. Conditions short-circuit the run
 * (status "skipped") if they evaluate false. Actions record an info log;
 * in this scaffold action invocations are simulated (real API calls are
 * wired per-connector in a follow-up), but the logging, persistence and
 * state machine are fully implemented.
 */
export async function executeWorkflow(opts: {
  workflowId: string;
  userId: string;
  steps: StepRow[];
  triggerPayload?: Record<string, unknown>;
}): Promise<ExecutionResult> {
  const start = now();
  const logs: LogEntry[] = [];
  let status: RunStatus = "running";

  const admin = isSupabaseAdminConfigured() ? createAdminClient() : null;

  // Create the run row.
  let runId = `run_${start}`;
  if (admin) {
    const { data, error } = await admin.from("workflow_runs").insert({
      workflow_id: opts.workflowId,
      user_id: opts.userId,
      status: "running",
      trigger_payload: opts.triggerPayload ?? {},
      started_at: new Date(start).toISOString(),
    }).select("id").single();
    if (!error && data) runId = data.id;
  }

  const log = (level: LogLevel, message: string, payload?: Record<string, unknown>) =>
    logs.push({ level, message, payload });

  const context: ExecutionContext = {
    workflowId: opts.workflowId,
    runId,
    payload: opts.triggerPayload ?? {},
    outputs: {},
  };

  log("info", `Exécution du workflow démarrée (run ${runId}).`, { steps: opts.steps.length });

  try {
    for (const step of [...opts.steps].sort((a, b) => a.position - b.position)) {
      const stepCfg = step.config as unknown as WorkflowStepConfig;
      log("debug", `Étape ${step.position + 1} — ${step.step_type}`, { connector: step.connector_id });

      if (step.step_type === "trigger") {
        // The trigger is the source of the payload; just record it.
        log("info", `Déclencheur: ${step.event_type ?? "unknown"} (${step.connector_id ?? "-"}).`);
        context.outputs[step.id] = context.payload;
        continue;
      }

      if (step.step_type === "condition") {
        const expr =
          (stepCfg.condition?.expression as string) ?? "{{payload}}" ;
        const passed = evaluateCondition(expr, {
          payload: context.payload,
          outputs: context.outputs,
        });
        if (!passed) {
          log("warning", `Condition non satisfaite — exécution ignorée.`, { expression: expr });
          status = "skipped";
          break;
        }
        log("info", `Condition satisfaite.`, { expression: expr });
        continue;
      }

      if (step.step_type === "action") {
        const actionType = step.action_type ?? "unknown";
        const connector = step.connector_id ? connectorMap[step.connector_id] : null;
        if (!connector) {
          log("error", `Connecteur inconnu: ${step.connector_id}`);
          status = "failed";
          break;
        }
        const actionDef = connector.actions.find((a) => a.id === actionType);
        log("info", `Action exécutée: ${actionDef?.name ?? actionType} (${connector.name}).`, {
          config: stepCfg.action?.config,
        });
        context.outputs[step.id] = { connector: connector.id, action: actionType, executedAt: now() };
      }
    }

    if (status === "running") status = "success";
  } catch (err) {
    status = "failed";
    log("error", `Erreur d'exécution: ${err instanceof Error ? err.message : "inconnue"}`);
  }

  const completedAt = now();
  const durationMs = completedAt - start;
  log("info", `Exécution terminée: ${status} en ${durationMs}ms.`);

  // Persist logs and finalize the run.
  if (admin) {
    await admin.from("execution_logs").insert(
      logs.map((l) => ({
        run_id: runId,
        workflow_id: opts.workflowId,
        user_id: opts.userId,
        level: l.level,
        message: l.message,
        payload: l.payload ?? {},
      }))
    );
    await admin
      .from("workflow_runs")
      .update({
        status,
        duration_ms: durationMs,
        completed_at: new Date(completedAt).toISOString(),
        error_message: status === "failed" ? logs.find((l) => l.level === "error")?.message : null,
      })
      .eq("id", runId);
    // Increment the workflow run counter.
    await admin.rpc("increment_workflow_runs", { wf_id: opts.workflowId }).then(() => null, () => null);
    await admin
      .from("automation_workflows")
      .update({ last_run_at: new Date(completedAt).toISOString() })
      .eq("id", opts.workflowId);
  }

  return {
    status,
    durationMs,
    errorMessage: status === "failed" ? logs.find((l) => l.level === "error")?.message : undefined,
    logs,
  };
}
