// Automation execution engine — dispatches a workflow run to either:
//   1. n8n (production engine) when N8N_* env vars are configured AND the
//      workflow has a stored `n8n_workflow_id`, OR
//   2. the built-in custom executor (lib/automation/executor.ts) otherwise.
//
// This keeps the existing custom engine intact as a fallback while letting
// n8n become the production execution backend when configured. Both engines
// write to the same `workflow_runs` + `execution_logs` tables so the UI
// history is unified regardless of backend.

import { isN8nConfigured } from "@/lib/env";
import { runWorkflow, getExecution } from "@/lib/n8n/client";
import type { N8nExecution } from "@/lib/n8n/client";
import { executeWorkflow } from "@/lib/automation/executor";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/env";
import type {
  ExecutionResult,
} from "@/lib/automation/types";
import type { RunStatus } from "@/types/integrations";

interface RunWorkflowOptions {
  workflowId: string;
  userId: string;
  steps: {
    id: string;
    step_type: string;
    connector_id: string | null;
    event_type: string | null;
    action_type: string | null;
    position: number;
    config: Record<string, unknown>;
  }[];
  n8nWorkflowId?: string | null;
  triggerPayload?: Record<string, unknown>;
}

interface WorkflowRow {
  id: string;
  user_id: string;
  n8n_workflow_id?: string | null;
}

/**
 * Run a workflow via the appropriate engine.
 *
 * @returns a unified ExecutionResult (status, durationMs, logs, error).
 */
export async function runWorkflowViaEngine(
  opts: RunWorkflowOptions
): Promise<ExecutionResult> {
  const useN8n =
    isN8nConfigured() && Boolean(opts.n8nWorkflowId);

  if (useN8n) {
    const result = await runViaN8n(opts);
    if (result) return result;
    // If n8n failed to start (network/config), fall back to the custom
    // executor so the user still gets a result + log trail.
  }

  return executeWorkflow({
    workflowId: opts.workflowId,
    userId: opts.userId,
    steps: opts.steps,
    triggerPayload: opts.triggerPayload,
  });
}

/**
 * Execute the workflow through n8n and mirror the result into our
 * workflow_runs/execution_logs tables for unified history + UI.
 */
async function runViaN8n(opts: RunWorkflowOptions): Promise<ExecutionResult | null> {
  const n8nId = opts.n8nWorkflowId!;
  const admin = isSupabaseAdminConfigured() ? createAdminClient() : null;
  const start = Date.now();

  let runId = `run_${start}`;
  if (admin) {
    const { data } = await admin
      .from("workflow_runs")
      .insert({
        workflow_id: opts.workflowId,
        user_id: opts.userId,
        status: "running",
        trigger_payload: opts.triggerPayload ?? {},
        started_at: new Date(start).toISOString(),
      })
      .select("id")
      .single();
    if (data) runId = data.id;
  }

  const logs: {
    level: "info" | "warning" | "error" | "debug";
    message: string;
    payload?: Record<string, unknown>;
  }[] = [];

  logs.push({
    level: "info",
    message: `Exécution via n8n (workflow ${n8nId}).`,
  });

  const exec = await runWorkflow(n8nId, opts.triggerPayload ?? {});
  if (!exec) {
    logs.push({
      level: "error",
      message: "n8n n'a pas pu démarrer l'exécution.",
    });
    await finalizeN8nRun(admin, opts.workflowId, runId, start, "failed", logs);
    return {
      status: "failed",
      durationMs: Date.now() - start,
      errorMessage: "n8n n'a pas pu démarrer l'exécution.",
      logs,
    };
  }

  // Poll the n8n execution until terminal (max ~10s).
  let final = exec;
  const pollStart = Date.now();
  while (final.status === "running" || final.status === "pending") {
    if (Date.now() - pollStart > 10_000) {
      logs.push({ level: "warning", message: "Délai d'attente n8n dépassé." });
      break;
    }
    await new Promise((r) => setTimeout(r, 800));
    const updated = await getExecution(exec.id);
    if (updated) final = updated;
  }

  const status = mapN8nStatus(final.status);
  logs.push({
    level: status === "success" ? "info" : "error",
    message:
      status === "success"
        ? `Exécution n8n terminée: succès.`
        : `Échec n8n: ${final.errorMessage ?? "erreur inconnue"}`,
    payload: { executionId: exec.id, mode: final.mode },
  });

  await finalizeN8nRun(admin, opts.workflowId, runId, start, status, logs, final.errorMessage);

  return {
    status,
    durationMs: Date.now() - start,
    errorMessage: status === "failed" ? final.errorMessage : undefined,
    logs,
  };
}

/** Persist the mirrored n8n run row + logs + workflow counters. */
async function finalizeN8nRun(
  admin: ReturnType<typeof createAdminClient>,
  workflowId: string,
  runId: string,
  start: number,
  status: RunStatus,
  logs: { level: "info" | "warning" | "error" | "debug"; message: string; payload?: Record<string, unknown> }[],
  errorMessage?: string
): Promise<void> {
  if (!admin) return;
  const completedAt = Date.now();
  await admin.from("execution_logs").insert(
    logs.map((l) => ({
      run_id: runId,
      workflow_id: workflowId,
      level: l.level,
      message: l.message,
      payload: l.payload ?? {},
    }))
  );
  await admin
    .from("workflow_runs")
    .update({
      status,
      duration_ms: completedAt - start,
      completed_at: new Date(completedAt).toISOString(),
      error_message:
        status === "failed" ? errorMessage ?? logs.find((l) => l.level === "error")?.message : null,
    })
    .eq("id", runId);
  await admin
    .rpc("increment_workflow_runs", { wf_id: workflowId })
    .then(() => null, () => null);
  await admin
    .from("automation_workflows")
    .update({ last_run_at: new Date(completedAt).toISOString() })
    .eq("id", workflowId);
}

function mapN8nStatus(s: N8nExecution["status"]): RunStatus {
  if (s === "success") return "success";
  if (s === "failed") return "failed";
  if (s === "running") return "running";
  if (s === "pending") return "pending";
  return "success";
}

/** Fetch a workflow's n8n_workflow_id from the DB (server-side). */
export async function getWorkflowN8nId(
  workflowId: string
): Promise<string | null> {
  const admin = isSupabaseAdminConfigured() ? createAdminClient() : null;
  if (!admin) return null;
  const { data } = (await admin
    .from("automation_workflows")
    .select("id, user_id, n8n_workflow_id")
    .eq("id", workflowId)
    .single()) as unknown as { data: WorkflowRow | null };
  return data?.n8n_workflow_id ?? null;
}

export type { WorkflowRow };
