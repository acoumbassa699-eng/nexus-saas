// Subscription / billing service.
// In production these would call the Stripe API and sync state to the DB.

import type { Plan } from "@/types";
import { plans, getPlan } from "@/lib/data";

export function getAvailablePlans(): Plan[] {
  return plans;
}

export function getPlanInfo(planId: string): Plan | undefined {
  return getPlan(planId);
}

export function calculatePrice(planId: string, cycle: "monthly" | "annual"): number {
  const plan = getPlan(planId);
  if (!plan) return 0;
  return cycle === "annual" ? plan.annualPrice : plan.monthlyPrice;
}

export function canUserAccessPlan(
  currentPlan: string,
  requestedPlan: string
): boolean {
  const tiers = ["free", "pro", "business", "enterprise"];
  const currentIdx = tiers.indexOf(currentPlan);
  const requestedIdx = tiers.indexOf(requestedPlan);
  return requestedIdx > currentIdx;
}

// In production:
//   - createCheckoutSession(userId, planId, cycle) → Stripe Checkout
//   - createPortalSession(userId) → Stripe Customer Portal
//   - handleWebhook(event) → sync subscription state to DB
