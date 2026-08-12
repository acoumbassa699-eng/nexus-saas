// Mock data for the Integrations & Automation layer.
// Used as a fallback when Supabase is not configured or a table is empty,
// so the UI is always demonstrable.

import type {
  Integration,
  AutomationWorkflow,
  WorkflowRun,
  MarketplaceApp,
} from "@/types/integrations";
import { connectors } from "@/lib/connectors/registry";

export const mockIntegrations: Integration[] = [
  {
    id: "int_1",
    userId: "usr_1",
    connectorId: "github",
    name: "GitHub",
    category: "development",
    status: "connected",
    metadata: { externalAccount: "acme-corp" },
    lastSyncedAt: new Date(Date.now() - 3600_000).toISOString(),
    createdAt: "2024-06-01T10:00:00Z",
    updatedAt: "2024-08-10T12:00:00Z",
  },
  {
    id: "int_2",
    userId: "usr_1",
    connectorId: "slack",
    name: "Slack",
    category: "communication",
    status: "connected",
    metadata: { externalAccount: "Nexus Workspace" },
    lastSyncedAt: new Date(Date.now() - 7200_000).toISOString(),
    createdAt: "2024-07-15T09:00:00Z",
    updatedAt: "2024-08-09T08:00:00Z",
  },
  {
    id: "int_3",
    userId: "usr_1",
    connectorId: "notion",
    name: "Notion",
    category: "productivity",
    status: "error",
    metadata: {},
    lastSyncedAt: new Date(Date.now() - 86400_000).toISOString(),
    createdAt: "2024-05-20T14:00:00Z",
    updatedAt: "2024-08-08T16:00:00Z",
  },
];

export const mockWorkflows: AutomationWorkflow[] = [
  {
    id: "wf_1",
    userId: "usr_1",
    name: "Notification de commit GitHub",
    description: "Envoie un message Slack à chaque nouveau commit sur main.",
    status: "active",
    triggerConnectorId: "github",
    triggerEventType: "new_commit",
    config: { channel: "#dev" },
    runCount: 142,
    lastRunAt: new Date(Date.now() - 1800_000).toISOString(),
    steps: [
      { id: "s1", workflowId: "wf_1", stepType: "trigger", connectorId: "github", eventType: "new_commit", actionType: null, position: 0, config: { repo: "acme/api" } },
      { id: "s2", workflowId: "wf_1", stepType: "condition", connectorId: null, eventType: null, actionType: null, position: 1, config: { condition: { expression: "{{payload.branch}} == 'main'" } } },
      { id: "s3", workflowId: "wf_1", stepType: "action", connectorId: "slack", eventType: null, actionType: "send_message", position: 2, config: { action: { config: { channel: "#dev", text: "Nouveau commit par {{payload.author}}" } } } },
    ],
    createdAt: "2024-06-10T10:00:00Z",
    updatedAt: "2024-08-01T12:00:00Z",
  },
  {
    id: "wf_2",
    userId: "usr_1",
    name: "Nouvelle vidéo YouTube → Réseaux sociaux",
    description: "Annonce une nouvelle vidéo YouTube sur X et LinkedIn.",
    status: "active",
    triggerConnectorId: "youtube",
    triggerEventType: "new_video",
    config: {},
    runCount: 28,
    lastRunAt: new Date(Date.now() - 86400_000).toISOString(),
    steps: [],
    createdAt: "2024-07-01T10:00:00Z",
    updatedAt: "2024-08-05T12:00:00Z",
  },
  {
    id: "wf_3",
    userId: "usr_1",
    name: "Email reçu → Créer une tâche Notion",
    description: "Crée une page Notion pour chaque email reçu marqué important.",
    status: "paused",
    triggerConnectorId: "gmail",
    triggerEventType: "new_email",
    config: {},
    runCount: 56,
    lastRunAt: new Date(Date.now() - 3 * 86400_000).toISOString(),
    steps: [],
    createdAt: "2024-06-20T10:00:00Z",
    updatedAt: "2024-07-30T12:00:00Z",
  },
];

export const mockRuns: WorkflowRun[] = [
  {
    id: "run_1",
    workflowId: "wf_1",
    status: "success",
    triggerPayload: { branch: "main", author: "marie", sha: "a1b2c3d" },
    errorMessage: null,
    durationMs: 1240,
    startedAt: new Date(Date.now() - 1800_000).toISOString(),
    completedAt: new Date(Date.now() - 1798_000).toISOString(),
  },
  {
    id: "run_2",
    workflowId: "wf_1",
    status: "failed",
    triggerPayload: { branch: "main", author: "paul", sha: "e4f5g6h" },
    errorMessage: "Connecteur Slack: jeton expiré",
    durationMs: 320,
    startedAt: new Date(Date.now() - 5400_000).toISOString(),
    completedAt: new Date(Date.now() - 5397_000).toISOString(),
  },
  {
    id: "run_3",
    workflowId: "wf_2",
    status: "success",
    triggerPayload: { videoId: "vid_123", title: "Comment automatiser votre SaaS" },
    errorMessage: null,
    durationMs: 2150,
    startedAt: new Date(Date.now() - 86400_000).toISOString(),
    completedAt: new Date(Date.now() - 86398_000).toISOString(),
  },
  {
    id: "run_4",
    workflowId: "wf_1",
    status: "skipped",
    triggerPayload: { branch: "feature/x", author: "marie", sha: "i7j8k9l" },
    errorMessage: null,
    durationMs: 95,
    startedAt: new Date(Date.now() - 7200_000).toISOString(),
    completedAt: new Date(Date.now() - 7199_000).toISOString(),
  },
];

/** Build marketplace app entries from the connector registry (demo catalog). */
export const mockMarketplaceApps: MarketplaceApp[] = connectors.map((c) => ({
  id: `app_${c.id}`,
  connectorId: c.id,
  name: c.name,
  description: c.description,
  category: c.category,
  logoUrl: null,
  logoEmoji: c.logoEmoji,
  color: c.color,
  developer: c.developer,
  websiteUrl: c.websiteUrl ?? null,
  documentationUrl: c.documentationUrl ?? null,
  scopes: c.oauth?.scopes.split(" ") ?? [],
  actions: c.actions,
  events: c.events,
  popularity: c.featured ? 9000 : Math.floor(Math.random() * 5000),
  featured: c.featured ?? false,
  status: "published",
}));

/**
 * Branding (logo emoji + color) keyed by connector id.
 * Used to decorate marketplace_apps rows read from the DB with UI branding.
 */
export const connectorBranding = Object.fromEntries(
  connectors.map((c) => [c.id, { logoEmoji: c.logoEmoji, color: c.color }])
) as Record<string, { logoEmoji?: string; color: string }>;
