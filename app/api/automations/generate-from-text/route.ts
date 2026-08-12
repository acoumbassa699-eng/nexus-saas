import { NextRequest } from "next/server";
import { success, error } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { hasFeature } from "@/lib/permissions";
import {
  generateWorkflowFromText,
  isAiWorkflowGeneratorAvailable,
} from "@/lib/ai/workflow-generator";

// POST /api/automations/generate-from-text
// Converts a natural-language instruction into a draft workflow suggestion.
// Pro+ plans (aiWorkflowGenerator feature). Returns a draft the user can
// review/edit in the workflow builder before creating the workflow.
export async function POST(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  const plan = (user.plan as "free" | "pro" | "business" | "enterprise") ?? "free";
  if (!hasFeature(plan, "aiWorkflowGenerator")) {
    return error(
      "Le générateur de workflow par IA est disponible à partir du plan Pro.",
      403
    );
  }

  const body = await request.json().catch(() => null);
  if (!body?.text || typeof body.text !== "string") {
    return error("Une instruction en langage naturel est requise", 422);
  }

  const suggestion = generateWorkflowFromText(body.text);
  // Surface whether the LLM engine was used (true once OPENAI_API_KEY is wired).
  const meta = {
    aiPowered: isAiWorkflowGeneratorAvailable(),
    llmUsed: suggestion.aiPowered,
  };

  return success({ suggestion, ...meta }, 200, "Suggestion de workflow générée.");
}
