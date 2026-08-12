// Types for the Integrations & Automation layer.

export type IntegrationStatus =
  | "connected"
  | "disconnected"
  | "error"
  | "expired"
  | "pending";

export type ConnectionType = "oauth2" | "api_key" | "webhook" | "service_account";

export type ConnectorCategory =
  | "development"
  | "google"
  | "social"
  | "communication"
  | "productivity"
  | "cloud";

export type WorkflowStatus = "active" | "paused" | "draft" | "archived";

export type StepType = "trigger" | "condition" | "action";

export type RunStatus = "success" | "failed" | "running" | "pending" | "skipped";

export type LogLevel = "info" | "warning" | "error" | "debug";

export type MarketplaceStatus =
  | "published"
  | "pending_review"
  | "draft"
  | "rejected";

export interface Integration {
  id: string;
  userId: string;
  connectorId: string;
  name: string;
  category: ConnectorCategory;
  status: IntegrationStatus;
  metadata: Record<string, unknown>;
  lastSyncedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OauthConnection {
  id: string;
  integrationId: string;
  userId: string;
  connectionType: ConnectionType;
  externalAccountId: string | null;
  externalAccountName: string | null;
  externalAccountEmail: string | null;
  scopes: string[];
  tokenType: string;
  expiresAt: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface AutomationWorkflow {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  status: WorkflowStatus;
  triggerConnectorId: string | null;
  triggerEventType: string | null;
  config: Record<string, unknown>;
  runCount: number;
  lastRunAt: string | null;
  steps?: WorkflowStep[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowStep {
  id: string;
  workflowId: string;
  stepType: StepType;
  connectorId: string | null;
  eventType: string | null;
  actionType: string | null;
  position: number;
  config: Record<string, unknown>;
}

export interface WorkflowRun {
  id: string;
  workflowId: string;
  status: RunStatus;
  triggerPayload: Record<string, unknown>;
  errorMessage: string | null;
  durationMs: number | null;
  startedAt: string;
  completedAt: string | null;
  logs?: ExecutionLog[];
}

export interface ExecutionLog {
  id: string;
  runId: string;
  workflowId: string | null;
  stepId: string | null;
  level: LogLevel;
  message: string;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface MarketplaceApp {
  id: string;
  connectorId: string;
  name: string;
  description: string | null;
  category: ConnectorCategory;
  logoUrl: string | null;
  /** UI-only branding fields (not persisted); populated from the connector registry. */
  logoEmoji?: string;
  color?: string;
  developer: string | null;
  websiteUrl: string | null;
  documentationUrl: string | null;
  scopes: string[];
  actions: ConnectorAction[];
  events: ConnectorEvent[];
  popularity: number;
  featured: boolean;
  status: MarketplaceStatus;
}

// Re-exported by lib/connectors/types.ts so connectors define actions/events
// against the same canonical contract used by the marketplace + engine.
export interface ConnectorAction {
  id: string;
  name: string;
  description: string;
  fields?: ConnectorField[];
}

export interface ConnectorEvent {
  id: string;
  name: string;
  description: string;
  fields?: ConnectorField[];
}

export interface ConnectorField {
  key: string;
  label: string;
  type: "text" | "textarea" | "select" | "boolean" | "number";
  required?: boolean;
  placeholder?: string;
  options?: { label: string; value: string }[];
  secret?: boolean;
}
