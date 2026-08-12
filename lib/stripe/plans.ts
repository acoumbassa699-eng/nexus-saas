import type { PlanId, BillingCycle } from "@/types/database";
import { env, isStripeConfigured } from "@/lib/env";
import { plans } from "@/lib/data";
import type { Plan } from "@/types";

// Maps a SaaS plan + billing cycle to its Stripe Price ID.
// Configure these in the Stripe Dashboard and set via environment variables
// (e.g. STRIPE_PRICE_PRO_MONTHLY, STRIPE_PRICE_PRO_ANNUAL, ...).

export interface StripePlanConfig {
  id: PlanId;
  name: string;
  monthlyPriceId: string | null;
  annualPriceId: string | null;
  priceMonthly: number; // in EUR (cents handled by Stripe)
  priceAnnual: number;
  trialDays: number;
  features: string[];
}

function priceId(plan: PlanId, cycle: BillingCycle): string | null {
  return process.env[`STRIPE_PRICE_${plan.toUpperCase()}_${cycle.toUpperCase()}`] ?? null;
}

export const stripePlans: Record<PlanId, StripePlanConfig> = {
  free: {
    id: "free",
    name: "Gratuit",
    monthlyPriceId: null, // Free plan has no Stripe price.
    annualPriceId: null,
    priceMonthly: 0,
    priceAnnual: 0,
    trialDays: 0,
    features: [],
  },
  pro: {
    id: "pro",
    name: "Pro",
    monthlyPriceId: priceId("pro", "monthly"),
    annualPriceId: priceId("pro", "annual"),
    priceMonthly: 19,
    priceAnnual: 190,
    trialDays: 14,
    features: [],
  },
  business: {
    id: "business",
    name: "Business",
    monthlyPriceId: priceId("business", "monthly"),
    annualPriceId: priceId("business", "annual"),
    priceMonthly: 49,
    priceAnnual: 490,
    trialDays: 14,
    features: [],
  },
  enterprise: {
    id: "enterprise",
    name: "Entreprise",
    monthlyPriceId: priceId("enterprise", "monthly"),
    annualPriceId: priceId("enterprise", "annual"),
    priceMonthly: 99,
    priceAnnual: 990,
    trialDays: 30,
    features: [],
  },
};

export function getStripePlan(planId: PlanId): StripePlanConfig | null {
  return stripePlans[planId] ?? null;
}

export function getStripePriceId(planId: PlanId, cycle: BillingCycle): string | null {
  const plan = getStripePlan(planId);
  if (!plan) return null;
  return cycle === "annual" ? plan.annualPriceId : plan.monthlyPriceId;
}

/** Merge the marketing plan info (features, descriptions) with the Stripe config. */
export function getFullPlan(planId: PlanId): Plan | undefined {
  return plans.find((p) => p.id === planId);
}

export const stripeEnabled = isStripeConfigured;
export { env };
