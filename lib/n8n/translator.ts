// Connector → n8n node translator.
//
// Translates our provider-agnostic WorkflowStep[] (connectorId + event/action
// id from the connector registry) into a valid n8n workflow JSON object
// (nodes + connections) that the n8n REST API accepts.
//
// The mapping table below lists the n8n node type for each connector id.
// When a connector isn't mapped, we fall back to a generic HTTP Request node
// so the workflow is still syntactically valid for n8n (the user can refine it
// later in the marketplace/credentials step).

import type { N8nNode } from "@/lib/n8n/client";
import { connectorMap } from "@/lib/connectors/registry";
import type { WorkflowStep } from "@/types/integrations";

/** Maps a Nexus connector id → n8n node type (trigger or action variant). */
const n8nNodeTypes: Record<
  string,
  { trigger: string; action: string }
> = {
  github: {
    trigger: "n8n-nodes-base.githubTrigger",
    action: "n8n-nodes-base.github",
  },
  gitlab: {
    trigger: "n8n-nodes-base.gitlabTrigger",
    action: "n8n-nodes-base.gitlab",
  },
  bitbucket: {
    trigger: "n8n-nodes-base.bitbucketTrigger",
    action: "n8n-nodes-base.bitbucket",
  },
  gmail: {
    trigger: "n8n-nodes-base.gmailTrigger",
    action: "n8n-nodes-base.gmail",
  },
  google_drive: {
    trigger: "n8n-nodes-base.googleDriveTrigger",
    action: "n8n-nodes-base.googleDrive",
  },
  google_calendar: {
    trigger: "n8n-nodes-base.googleCalendarTrigger",
    action: "n8n-nodes-base.googleCalendar",
  },
  google_sheets: {
    trigger: "n8n-nodes-base.googleSheetsTrigger",
    action: "n8n-nodes-base.googleSheets",
  },
  youtube: {
    trigger: "n8n-nodes-base.youTubeTrigger",
    action: "n8n-nodes-base.youTube",
  },
  slack: {
    trigger: "n8n-nodes-base.slackTrigger",
    action: "n8n-nodes-base.slack",
  },
  discord: {
    trigger: "n8n-nodes-base.discordTrigger",
    action: "n8n-nodes-base.discord",
  },
  microsoft_teams: {
    trigger: "n8n-nodes-base.microsoftTeamsTrigger",
    action: "n8n-nodes-base.microsoftTeams",
  },
  notion: {
    trigger: "n8n-nodes-base.notionTrigger",
    action: "n8n-nodes-base.notion",
  },
  trello: {
    trigger: "n8n-nodes-base.trelloTrigger",
    action: "n8n-nodes-base.trello",
  },
  jira: {
    trigger: "n8n-nodes-base.jiraTrigger",
    action: "n8n-nodes-base.jira",
  },
  asana: {
    trigger: "n8n-nodes-base.asanaTrigger",
    action: "n8n-nodes-base.asana",
  },
  twitter: {
    trigger: "n8n-nodes-base.twitterTrigger",
    action: "n8n-nodes-base.twitter",
  },
  facebook: {
    trigger: "n8n-nodes-base.facebookTrigger",
    action: "n8n-nodes-base.facebook",
  },
  instagram: {
    trigger: "n8n-nodes-base.instagramTrigger",
    action: "n8n-nodes-base.instagram",
  },
  linkedin: {
    trigger: "n8n-nodes-base.linkedInTrigger",
    action: "n8n-nodes-base.linkedIn",
  },
  tiktok: {
    trigger: "n8n-nodes-base.tikTokTrigger",
    action: "n8n-nodes-base.tikTok",
  },
  aws: {
    trigger: "n8n-nodes-base.awsTrigger",
    action: "n8n-nodes-base.aws",
  },
  cloudflare: {
    trigger: "n8n-nodes-base.cloudflareTrigger",
    action: "n8n-nodes-base.cloudflare",
  },
  supabase: {
    trigger: "n8n-nodes-base.supabaseTrigger",
    action: "n8n-nodes-base.supabase",
  },
  neon: {
    trigger: "n8n-nodes-base.neonTrigger",
    action: "n8n-nodes-base.neon",
  },
};

const GENERIC_HTTP_TRIGGER = "n8n-nodes-base.webhook";
const GENERIC_HTTP_ACTION = "n8n-nodes-base.httpRequest";

/** Build the n8n node type string for a step. */
function nodeTypeFor(
  connectorId: string | null,
  stepType: WorkflowStep["stepType"]
): string {
  if (!connectorId) {
    return stepType === "trigger"
      ? GENERIC_HTTP_TRIGGER
      : GENERIC_HTTP_ACTION;
  }
  const types = n8nNodeTypes[connectorId];
  if (!types) {
    return stepType === "trigger"
      ? GENERIC_HTTP_TRIGGER
      : GENERIC_HTTP_ACTION;
  }
  return stepType === "trigger" ? types.trigger : types.action;
}

/** Human-readable node name (stable, must be unique within a workflow). */
function nodeNameFor(
  step: WorkflowStep,
  connectorName: string | null
): string {
  const base = connectorName ?? step.connectorId ?? step.stepType;
  return `${base} (${step.stepType})`;
}

/**
 * Translate our WorkflowStep[] into an n8n workflow body:
 *   { name, nodes, connections }
 * The first trigger becomes a webhook/trigger node; conditions become IF
 * nodes; actions become connector nodes chained after the trigger.
 *
 * Connections are emitted so output(0) of each node feeds the next, with
 * IF nodes branching true→next action and false→end.
 */
export function translateToN8n(
  name: string,
  steps: WorkflowStep[]
): { name: string; nodes: N8nNode[]; connections: Record<string, unknown> } {
  const sorted = [...steps].sort((a, b) => a.position - b.position);
  const nodes: N8nNode[] = [];
  const connections: Record<string, unknown> = {};

  let x = 240;
  const y = 300;
  const stepGap = 260;

  sorted.forEach((step, idx) => {
    const connector = step.connectorId
      ? connectorMap[step.connectorId] ?? null
      : null;
    const nodeType = nodeTypeFor(step.connectorId, step.stepType);
    const nodeName = `${nodeNameFor(step, connector?.name ?? null)} ${idx + 1}`;

    if (step.stepType === "condition") {
      // Render a condition as an n8n IF node.
      const expression =
        (step.config as { condition?: { expression?: string } }).condition
          ?.expression ?? "{{}}";
      nodes.push({
        name: nodeName,
        type: "n8n-nodes-base.if",
        typeVersion: 2,
        position: [x, y],
        parameters: {
          conditions: {
            options: { caseSensitive: true, leftValue: "", typeValidation: "strict" },
            conditions: [
              {
                leftValue: expression,
                rightValue: "",
                operator: { type: "string", operation: "contains" },
              },
            ],
            combinator: "and",
          },
        },
      });
    } else {
      // Trigger or action → connector node.
      const parameters: Record<string, unknown> = {};
      // Surface the event/action id + step config as node parameters so n8n
      // knows which operation to perform.
      if (step.stepType === "trigger") {
        parameters.event = step.eventType ?? "manual";
      } else {
        parameters.resource = step.actionType ?? "execute";
      }
      Object.assign(parameters, step.config ?? {});

      nodes.push({
        name: nodeName,
        type: nodeType,
        typeVersion: 1,
        position: [x, y],
        parameters,
      });
    }

    // Chain connections: node[idx] → node[idx+1].
    if (idx > 0) {
      const prevName = nodes[idx - 1].name;
      const prevType = sorted[idx - 1].stepType;
      const outputKey =
        prevType === "condition" ? "true" : "main";
      (connections as Record<string, Record<string, unknown>>)[prevName] = {
        [outputKey]: [
          { node: nodeName, type: "main", index: 0 },
        ],
      };
    }

    x += stepGap;
  });

  // n8n requires a workflow to have at least one node; ensure a Manual Trigger
  // when the user's workflow has none (pure action-only draft).
  if (nodes.length === 0) {
    nodes.push({
      name: "Start",
      type: "n8n-nodes-base.manualTrigger",
      typeVersion: 1,
      position: [x, y],
      parameters: {},
    });
  }

  return { name, nodes, connections };
}
