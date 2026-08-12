import { NextResponse } from "next/server";
import { error } from "@/lib/api";
import type { PlanId } from "@/types/database";

export class PermissionDeniedError extends Error {}

/**
 * Server-side permission guard.
 *
 * Usage in an API route:
 *   const guard = requirePlanFeature(userPlan, "sso");
 *   if (guard) return guard; // 403 response
 *
 * Returns a 403 NextResponse when the plan doesn't include the feature,
 * or `null` when access is allowed.
 */
export function requirePlanFeature(
  plan: PlanId,
  feature: Parameters<typeof import("@/lib/permissions").hasFeature>[1]
): NextResponse | null {
  const { hasFeature } = require("@/lib/permissions");
  if (hasFeature(plan, feature)) return null;
  return error(
    `Votre plan (${plan}) ne permet pas d'accéder à cette fonctionnalité. Mettez à niveau pour continuer.`,
    403,
    "PLAN_UPGRADE_REQUIRED"
  );
}

/**
 * Server-side limit guard.
 * Returns a 402 (Payment Required) when the user has hit a plan limit.
 */
export function requireWithinLimit(
  plan: PlanId,
  feature: "projects" | "teamMembers" | "storage" | "apiCalls",
  current: number
): NextResponse | null {
  const { withinLimit } = require("@/lib/permissions");
  if (withinLimit(plan, feature, current)) return null;
  return error(
    `Limite du plan ${plan} atteinte pour "${feature}". Mettez à niveau votre abonnement.`,
    402,
    "PLAN_LIMIT_REACHED"
  );
}
