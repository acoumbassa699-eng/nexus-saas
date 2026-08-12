import Stripe from "stripe";
import { env, isStripeConfigured } from "@/lib/env";

/**
 * Server-side Stripe client.
 * Returns `null` when Stripe isn't configured (mock mode).
 */
export function getStripe(): Stripe | null {
  if (!isStripeConfigured()) return null;
  return new Stripe(env.stripeSecretKey, {
    // Use null to pin to the account's default API version.
    apiVersion: null as never,
    typescript: true,
  });
}
