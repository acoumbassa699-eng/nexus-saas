// Server-side automation quota helpers. Reads and bumps the monthly usage
// counters (workflows_created, executions_run) for plan-limit enforcement.
// Uses the service-role admin client (bypasses RLS) because webhook-triggered
// runs and the engine need to update quotas from server contexts.

import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/env";

export interface AutomationUsage {
  workflowsCreated: number;
  executionsRun: number;
}

function currentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Read the current month's automation usage for a user. */
export async function getAutomationUsage(
  userId: string
): Promise<AutomationUsage> {
  if (!isSupabaseAdminConfigured()) {
    return { workflowsCreated: 0, executionsRun: 0 };
  }
  const admin = createAdminClient();
  if (!admin) return { workflowsCreated: 0, executionsRun: 0 };
  const { data, error } = (await admin.rpc("get_automation_usage", {
    p_user_id: userId,
    p_month: currentMonth(),
  })) as unknown as {
    data:
      | Array<{
          workflows_created: number;
          executions_run: number;
        }>
      | null;
    error: unknown;
  };
  if (error || !data || data.length === 0) {
    return { workflowsCreated: 0, executionsRun: 0 };
  }
  return {
    workflowsCreated: data[0].workflows_created,
    executionsRun: data[0].executions_run,
  };
}

/** Increment the workflow-creation counter for the current month. */
export async function bumpWorkflowCreated(userId: string): Promise<void> {
  if (!isSupabaseAdminConfigured()) return;
  const admin = createAdminClient();
  if (!admin) return;
  await admin
    .rpc("bump_automation_usage", {
      p_user_id: userId,
      p_month: currentMonth(),
      p_field: "workflows_created",
      p_delta: 1,
    })
    .then(() => null, () => null);
}

/** Increment the execution counter for the current month. */
export async function bumpExecutionRun(userId: string): Promise<void> {
  if (!isSupabaseAdminConfigured()) return;
  const admin = createAdminClient();
  if (!admin) return;
  await admin
    .rpc("bump_automation_usage", {
      p_user_id: userId,
      p_month: currentMonth(),
      p_field: "executions_run",
      p_delta: 1,
    })
    .then(() => null, () => null);
}
