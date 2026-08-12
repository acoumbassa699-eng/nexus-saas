// n8n REST API client — server-only. n8n API keys are NEVER exposed to the
// client; this module reads them from env and talks directly to the n8n
// instance. Used as the production automation engine when N8N_* env vars are
// set; otherwise the built-in custom executor (lib/automation/executor.ts)
// runs workflows.
//
// Reference: https://docs.n8n.io/api/#tag/Workflow

import { env, isN8nConfigured } from "@/lib/env";
import type { RunStatus } from "@/types/integrations";

/** A minimal n8n workflow representation (the fields we use). */
export interface N8nWorkflow {
  id: string;
  name: string;
  active: boolean;
  nodes: N8nNode[];
  connections: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
}

export interface N8nNode {
  id?: string;
  name: string;
  type: string;
  typeVersion: number;
  position: [number, number];
  parameters: Record<string, unknown>;
  credentials?: Record<string, { id: string; name: string }>;
  webhookId?: string;
}

/** Result of triggering an n8n execution (status mapped to our RunStatus). */
export interface N8nExecution {
  id: string;
  status: RunStatus;
  finished?: boolean;
  mode?: string;
  startedAt?: string;
  stoppedAt?: string;
  errorMessage?: string;
  data?: Record<string, unknown>;
}

interface N8nResponse<T> {
  ok: boolean;
  data: T | null;
  error?: string;
}

function baseHeaders(): HeadersInit {
  return {
    "Content-Type": "application/json",
    "X-N8N-API-KEY": env.n8nApiKey,
  };
}

function apiUrl(path: string): string {
  const base = env.n8nBaseUrl.replace(/\/$/, "");
  return `${base}/api/v1${path}`;
}

async function call<T>(
  path: string,
  init?: RequestInit
): Promise<N8nResponse<T>> {
  if (!isN8nConfigured()) {
    return { ok: false, data: null, error: "n8n non configuré" };
  }
  try {
    const res = await fetch(apiUrl(path), {
      ...init,
      headers: { ...baseHeaders(), ...(init?.headers ?? {}) },
      cache: "no-store",
    });
    const text = await res.text();
    const body = text ? JSON.parse(text) : null;
    if (!res.ok) {
      const msg =
        body?.message ?? body?.error ?? `n8n HTTP ${res.status}`;
      return { ok: false, data: null, error: msg };
    }
    return { ok: true, data: body as T };
  } catch (err) {
    return {
      ok: false,
      data: null,
      error: err instanceof Error ? err.message : "n8n injoignable",
    };
  }
}

/** Health check — verify the n8n instance is reachable + API key valid. */
export async function pingN8n(): Promise<boolean> {
  if (!isN8nConfigured()) return false;
  const r = await call<{ data: unknown[] }>("/workflows?limit=1");
  return r.ok;
}

/** Create a workflow in n8n. Returns the n8n workflow id. */
export async function createWorkflow(
  payload: Pick<N8nWorkflow, "name" | "nodes" | "connections">
): Promise<{ id: string } | null> {
  const r = await call<{ id: string }>("/workflows", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return r.ok && r.data ? { id: r.data.id } : null;
}

/** Update an existing workflow's nodes/connections/name. */
export async function updateWorkflow(
  id: string,
  payload: Partial<Pick<N8nWorkflow, "name" | "nodes" | "connections">>
): Promise<boolean> {
  // n8n's PUT /workflows/{id} requires the full object incl. active flag.
  const existing = await getWorkflow(id);
  if (!existing) return false;
  const r = await call<{ id: string }>(`/workflows/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      name: payload.name ?? existing.name,
      nodes: payload.nodes ?? existing.nodes,
      connections: payload.connections ?? existing.connections,
      active: existing.active,
    }),
  });
  return r.ok;
}

/** Fetch a workflow by id. */
export async function getWorkflow(id: string): Promise<N8nWorkflow | null> {
  const r = await call<N8nWorkflow>(`/workflows/${id}`);
  return r.ok ? r.data : null;
}

/** Activate a workflow (start listening for triggers). */
export async function activateWorkflow(id: string): Promise<boolean> {
  const r = await call<{ id: string }>(`/workflows/${id}/activate`, {
    method: "POST",
  });
  return r.ok;
}

/** Deactivate a workflow. */
export async function deactivateWorkflow(id: string): Promise<boolean> {
  const r = await call<{ id: string }>(`/workflows/${id}/deactivate`, {
    method: "POST",
  });
  return r.ok;
}

/** Delete a workflow from n8n. */
export async function deleteWorkflow(id: string): Promise<boolean> {
  const r = await call<{ id: string }>(`/workflows/${id}`, {
    method: "DELETE",
  });
  return r.ok;
}

/**
 * Manually trigger a workflow execution (test-run). n8n runs the workflow
 * once with the provided start-data. Polls the execution until it settles.
 */
export async function runWorkflow(
  workflowId: string,
  data?: Record<string, unknown>
): Promise<N8nExecution | null> {
  // POST /executions/run starts a run for a manual-trigger workflow.
  const r = await call<{ executionId: string } | { id: string }>(
    `/executions/run`,
    {
      method: "POST",
      body: JSON.stringify({
        workflowId,
        runData: { startData: data ?? {} },
      }),
    }
  );
  if (!r.ok || !r.data) return null;
  const execId =
    (r.data as { executionId?: string; id?: string }).executionId ??
    (r.data as { id?: string }).id;
  if (!execId) return null;
  // Poll once for the result (manual runs usually complete quickly).
  return await getExecution(execId);
}

/** Retrieve an execution and map its status to our RunStatus contract. */
export async function getExecution(id: string): Promise<N8nExecution | null> {
  const r = await call<N8nExecution & { status: string; data?: { error?: string } }>(
    `/executions/${id}`
  );
  if (!r.ok || !r.data) return null;
  const e = r.data;
  const mapped = mapStatus(e.status);
  return {
    id: e.id,
    status: mapped,
    finished: e.finished ?? mapped !== "running",
    mode: e.mode,
    startedAt: e.startedAt,
    stoppedAt: e.stoppedAt,
    errorMessage:
      (e.errorMessage as string | undefined) ??
      (e.data?.error as string | undefined),
    data: e.data,
  };
}

/** Retrieve the latest executions for a workflow (history). */
export async function listExecutions(
  workflowId: string,
  limit = 20
): Promise<N8nExecution[]> {
  const r = await call<{ data: (N8nExecution & { workflowId: string; status: string })[] }>(
    `/executions?workflowId=${encodeURIComponent(workflowId)}&limit=${limit}`
  );
  if (!r.ok || !r.data?.data) return [];
  return r.data.data.map((e) => ({
    id: e.id,
    status: mapStatus(e.status),
    finished: mappedFinished(e.status),
    mode: e.mode,
    startedAt: e.startedAt,
    stoppedAt: e.stoppedAt,
    errorMessage:
      (e.errorMessage as string | undefined) ??
      (e.data?.error as string | undefined),
    data: e.data,
  }));
}

/** Map n8n execution statuses onto our RunStatus enum. */
function mapStatus(n8nStatus: string): RunStatus {
  switch (n8nStatus) {
    case "success":
    case "succeeded":
      return "success";
    case "failed":
    case "error":
    case "crashed":
      return "failed";
    case "running":
      return "running";
    case "waiting":
    case "queued":
      return "pending";
    default:
      return "success"; // unknown → treat as success for non-error terminals
  }
}

function mappedFinished(n8nStatus: string): boolean {
  return !["running", "waiting", "queued"].includes(n8nStatus);
}
