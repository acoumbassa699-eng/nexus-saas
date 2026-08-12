// AI workflow generator — converts a natural-language instruction into a
// draft WorkflowStep[] suggestion.
//
// CURRENT: a deterministic keyword-based parser that recognizes common
// trigger/action phrases and maps them onto the connector registry. This
// ships today as a usable "smart suggestion" feature.
//
// FUTURE: when an LLM provider key is configured (e.g. OPENAI_API_KEY), the
// `generateWorkflowFromText` entry point will be swapped to call an LLM that
// returns a structured WorkflowStep[] JSON. The function signature + return
// shape stay identical so the UI and API layer don't change — only the
// internal implementation upgrades from rule-based to model-based.
//
// Example:
//   "Quand je reçois un email, crée une tâche et préviens mon équipe"
//   → [trigger gmail.new_email, action notion.create_page, action slack.send_message]

import { connectors, connectorMap } from "@/lib/connectors/registry";
import type { WorkflowStep } from "@/types/integrations";

/** A suggested workflow returned by the AI generator. */
export interface AISuggestedWorkflow {
  name: string;
  description: string;
  steps: Omit<WorkflowStep, "id" | "workflowId">[];
  /** How confident the generator is in the suggestion (0–1). */
  confidence: number;
  /** Whether an LLM was used (false = rule-based fallback). */
  aiPowered: boolean;
}

interface ConnectorHint {
  /** Connector id to match. */
  connectorId: string;
  /** Keywords that indicate this connector (lowercased). */
  keywords: string[];
  /** Default event id to use for a trigger. */
  defaultEvent?: string;
  /** Default action id to use for an action. */
  defaultAction?: string;
}

// Keyword → connector mapping for the rule-based parser.
const connectorHints: ConnectorHint[] = [
  { connectorId: "github", keywords: ["github", "commit", "pull request", "pr", "issue", "dépôt", "repo"], defaultEvent: "new_commit", defaultAction: "create_issue" },
  { connectorId: "gitlab", keywords: ["gitlab", "pipeline", "merge request", "mr"], defaultEvent: "new_commit", defaultAction: "create_issue" },
  { connectorId: "bitbucket", keywords: ["bitbucket"], defaultEvent: "new_commit", defaultAction: "create_issue" },
  { connectorId: "gmail", keywords: ["email", "e-mail", "gmail", "mail", "courriel"], defaultEvent: "new_email", defaultAction: "send_email" },
  { connectorId: "google_drive", keywords: ["drive", "fichier", "dossier", "document"], defaultEvent: "new_file", defaultAction: "upload_file" },
  { connectorId: "google_calendar", keywords: ["calendrier", "événement", "event", "réunion", "meeting"], defaultEvent: "event_starting", defaultAction: "create_event" },
  { connectorId: "google_sheets", keywords: ["sheet", "feuille", "tableur", "ligne", "cellule"], defaultEvent: "row_added", defaultAction: "append_row" },
  { connectorId: "youtube", keywords: ["youtube", "vidéo", "video", "chaîne"], defaultEvent: "new_video", defaultAction: "upload_video" },
  { connectorId: "slack", keywords: ["slack", "message", "notification", "canal", "préviens", "équipe", "equipe"], defaultAction: "send_message" },
  { connectorId: "discord", keywords: ["discord"], defaultAction: "send_message" },
  { connectorId: "microsoft_teams", keywords: ["teams", "microsoft teams"], defaultAction: "send_message" },
  { connectorId: "notion", keywords: ["notion", "tâche", "tache", "page", "base de données"], defaultAction: "create_page" },
  { connectorId: "trello", keywords: ["trello", "carte", "tableau"], defaultEvent: "card_created", defaultAction: "create_card" },
  { connectorId: "jira", keywords: ["jira", "ticket", "bug"], defaultEvent: "issue_created", defaultAction: "create_issue" },
  { connectorId: "asana", keywords: ["asana", "projet", "task"], defaultAction: "create_task" },
  { connectorId: "twitter", keywords: ["twitter", "x ", "tweet"], defaultAction: "post_tweet" },
  { connectorId: "facebook", keywords: ["facebook", "meta"], defaultAction: "post" },
  { connectorId: "instagram", keywords: ["instagram", "insta"], defaultAction: "post" },
  { connectorId: "linkedin", keywords: ["linkedin", "réseau", "professionnel"], defaultAction: "post" },
  { connectorId: "tiktok", keywords: ["tiktok"], defaultAction: "post" },
  { connectorId: "aws", keywords: ["aws", "lambda", "s3", "cloud"], defaultAction: "invoke_lambda" },
  { connectorId: "cloudflare", keywords: ["cloudflare", "dns", "cache"], defaultAction: "purge_cache" },
  { connectorId: "supabase", keywords: ["supabase", "postgres", "sql"], defaultAction: "run_query" },
  { connectorId: "neon", keywords: ["neon", "branch"], defaultAction: "create_branch" },
];

const triggerMarkers = [
  "quand",
  "lorsque",
  "à chaque",
  "a chaque",
  "si je reçois",
  "quand je reçois",
  "when",
  "every time",
];

const conditionMarkers = [
  "si",
  "seulement si",
  "condition",
  "sauf si",
  "unless",
];

interface ParsedClause {
  text: string;
  role: "trigger" | "condition" | "action" | "unknown";
  connectorId: string | null;
  type: string | null; // event id for trigger, action id for action
}

/** Split a sentence into clauses by common connectors (French + English). */
function splitClauses(text: string): string[] {
  return text
    .split(/\s*(?:,|puis|puis |ensuite|after that|then| and | et )\s*/i)
    .map((c) => c.trim())
    .filter(Boolean);
}

/** Detect the role of a clause (trigger/condition/action). */
function detectRole(clause: string, isFirst: boolean): ParsedClause["role"] {
  const lower = clause.toLowerCase();
  if (conditionMarkers.some((m) => lower.startsWith(m))) return "condition";
  if (triggerMarkers.some((m) => lower.includes(m))) return "trigger";
  if (isFirst) return "trigger";
  return "action";
}

/** Find the best-matching connector for a clause. */
function matchConnector(clause: string): {
  connectorId: string | null;
  type: string | null;
  isTrigger: boolean;
} {
  const lower = clause.toLowerCase();
  let best: { connectorId: string; score: number } | null = null;
  for (const hint of connectorHints) {
    const score = hint.keywords.reduce(
      (acc, kw) => (lower.includes(kw) ? acc + kw.length : acc),
      0
    );
    if (score > 0 && (!best || score > best.score)) {
      best = { connectorId: hint.connectorId, score };
    }
  }
  if (!best) return { connectorId: null, type: null, isTrigger: false };

  const hint = connectorHints.find((h) => h.connectorId === best!.connectorId)!;
  // A trigger is implied if the clause mentions receiving/happening.
  const isTrigger =
    triggerMarkers.some((m) => lower.includes(m)) ||
    lower.includes("reçois") ||
    lower.includes("nouveau") ||
    lower.includes("nouvelle") ||
    lower.includes("receive");
  const type = isTrigger
    ? hint.defaultEvent ?? null
    : hint.defaultAction ?? null;
  return { connectorId: best.connectorId, type, isTrigger };
}

/**
 * Convert a natural-language instruction into a suggested workflow.
 * The suggestion can be edited in the builder before creation.
 */
export function generateWorkflowFromText(
  instruction: string
): AISuggestedWorkflow {
  const clauses = splitClauses(instruction);
  const parsed: ParsedClause[] = clauses.map((text, i) => {
    const role = detectRole(text, i === 0);
    const match = matchConnector(text);
    const inferredRole =
      role === "unknown"
        ? match.isTrigger
          ? "trigger"
          : "action"
        : role;
    return {
      text,
      role: inferredRole,
      connectorId: match.connectorId,
      type:
        inferredRole === "trigger"
          ? match.type
          : inferredRole === "action"
          ? match.type
          : null,
    };
  });

  // Build step drafts in order.
  const steps: Omit<WorkflowStep, "id" | "workflowId">[] = parsed.map(
    (p, i) => {
      if (p.role === "condition") {
        // Use the clause text as the condition expression (heuristic).
        return {
          stepType: "condition" as const,
          connectorId: null,
          eventType: null,
          actionType: null,
          position: i,
          config: {
            condition: {
              expression: `{{payload.message}} contains '${p.text
                .replace(/^.*si\s*/i, "")
                .slice(0, 40)
                .trim()}'`,
            },
          },
        };
      }
      const connector = p.connectorId ? connectorMap[p.connectorId] : null;
      return {
        stepType: (p.role === "trigger" ? "trigger" : "action") as
          | "trigger"
          | "action",
        connectorId: p.connectorId,
        eventType: p.role === "trigger" ? p.type : null,
        actionType: p.role === "action" ? p.type : null,
        position: i,
        config: connector ? { label: connector.name } : {},
      };
    }
  );

  // Ensure at least a trigger + one action so the draft is usable.
  if (!steps.some((s) => s.stepType === "trigger")) {
    steps.unshift({
      stepType: "trigger",
      connectorId: "gmail",
      eventType: "new_email",
      actionType: null,
      position: 0,
      config: {},
    });
  }
  if (!steps.some((s) => s.stepType === "action")) {
    steps.push({
      stepType: "action",
      connectorId: "slack",
      eventType: null,
      actionType: "send_message",
      position: steps.length,
      config: {},
    });
  }
  // Re-index positions.
  steps.forEach((s, i) => (s.position = i));

  const usedConnectors = Array.from(
    new Set(steps.map((s) => s.connectorId).filter(Boolean))
  ).map((id) => (id ? connectorMap[id]?.name ?? id : id));

  return {
    name: instruction.slice(0, 60).trim() || "Workflow généré",
    description: `Workflow suggéré depuis : "${instruction}"`,
    steps,
    confidence: usedConnectors.length > 0 ? 0.7 : 0.3,
    aiPowered: false, // rule-based today; flips to true when LLM is wired.
  };
}

/** Whether the LLM-powered generator is available (env-gated, future). */
export function isAiWorkflowGeneratorAvailable(): boolean {
  // Will return true when OPENAI_API_KEY (or similar) is configured.
  return Boolean(process.env.OPENAI_API_KEY);
}
