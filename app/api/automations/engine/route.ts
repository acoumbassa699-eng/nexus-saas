import { NextRequest } from "next/server";
import { success } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { isN8nConfigured } from "@/lib/env";
import { pingN8n } from "@/lib/n8n/client";

// GET /api/automations/engine — report the active execution backend + health.
// Lets the UI badge "Moteur n8n actif" vs "Moteur local" without leaking keys.
export async function GET(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  const n8nConfigured = isN8nConfigured();
  let n8nReachable = false;
  if (n8nConfigured) {
    n8nReachable = await pingN8n();
  }

  return success({
    engine: n8nReachable ? "n8n" : "builtin",
    n8nConfigured,
    n8nReachable,
    // When n8n is configured but unreachable, runs transparently fall back
    // to the built-in engine.
    fallbackAvailable: true,
  });
}
