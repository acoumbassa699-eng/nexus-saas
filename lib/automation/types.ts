// Core automation types: trigger -> condition -> action -> log.
// The engine is intentionally provider-agnostic — steps reference a connector
// id + event/action id, and the executor resolves them via the connector registry.

import type { StepType, RunStatus, LogLevel } from "@/types/integrations";

export interface AutomationTrigger {
  connectorId: string;
  eventType: string;
  config: Record<string, unknown>;
}

export interface AutomationCondition {
  connectorId: string | null;
  /** Expression evaluated against the trigger payload, e.g. "{{payload.status}} == 'success'". */
  expression: string;
}

export interface AutomationAction {
  connectorId: string;
  actionType: string;
  config: Record<string, unknown>;
}

export interface WorkflowStepConfig {
  type: StepType;
  trigger?: AutomationTrigger;
  condition?: AutomationCondition;
  action?: AutomationAction;
}

export interface ExecutionContext {
  workflowId: string;
  runId: string;
  /** The trigger payload that started this run. */
  payload: Record<string, unknown>;
  /** Accumulated outputs from prior steps, available to later steps. */
  outputs: Record<string, unknown>;
}

export interface ExecutionResult {
  status: RunStatus;
  durationMs: number;
  errorMessage?: string;
  logs: { level: LogLevel; message: string; payload?: Record<string, unknown> }[];
}

/** Template-engine helper: replace {{path.to.value}} tokens in a string using a context. */
export function renderTemplate(template: string, context: Record<string, unknown>): string {
  return template.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, expr: string) => {
    const value = resolvePath(expr.trim(), context);
    return value === undefined || value === null ? "" : String(value);
  });
}

/** Resolve a dotted path (e.g. "payload.user.name") against a context object. */
export function resolvePath(path: string, context: Record<string, unknown>): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object") {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, context);
}

/** Evaluate a simple condition expression like "{{payload.x}} == 'value'". */
export function evaluateCondition(expression: string, context: Record<string, unknown>): boolean {
  const rendered = renderTemplate(expression, context).trim();
  // Support: == 'value', != 'value', contains 'x', > 5, < 5
  const eqMatch = rendered.match(/^(.+?)\s*==\s*['"](.*)['"]$/);
  if (eqMatch) return eqMatch[1].trim() === eqMatch[2];
  const neqMatch = rendered.match(/^(.+?)\s*!=\s*['"](.*)['"]$/);
  if (neqMatch) return neqMatch[1].trim() !== neqMatch[2];
  const containsMatch = rendered.match(/^(.+?)\s+contains\s+['"](.*)['"]$/);
  if (containsMatch) return containsMatch[1].includes(containsMatch[2]);
  const gtMatch = rendered.match(/^(.+?)\s*>\s*(\d+(?:\.\d+)?)$/);
  if (gtMatch) return Number(gtMatch[1]) > Number(gtMatch[2]);
  const ltMatch = rendered.match(/^(.+?)\s*<\s*(\d+(?:\.\d+)?)$/);
  if (ltMatch) return Number(ltMatch[1]) < Number(ltMatch[2]);
  // Bare truthy check
  return rendered !== "" && rendered !== "false" && rendered !== "0";
}
