import { getStripe } from "@/lib/stripe/client";
import { getStripePriceId } from "@/lib/stripe/plans";
import type { PlanId, BillingCycle } from "@/types/database";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Stripe } from "stripe";

export class StripeError extends Error {}

function ensureStripe(): Stripe {
  const stripe = getStripe();
  if (!stripe) throw new StripeError("Stripe n'est pas configuré");
  return stripe;
}

/** Create a Stripe Checkout session for subscribing to a plan. */
export async function createCheckoutSession(opts: {
  userId: string;
  userEmail: string;
  planId: PlanId;
  cycle: BillingCycle;
  successUrl: string;
  cancelUrl: string;
}): Promise<{ url: string }> {
  const stripe = ensureStripe();

  if (opts.planId === "free") {
    throw new StripeError("Le plan gratuit ne nécessite pas de paiement");
  }

  const priceId = getStripePriceId(opts.planId, opts.cycle);
  if (!priceId) {
    throw new StripeError(
      `Aucun prix Stripe configuré pour le plan "${opts.planId}" (${opts.cycle}). ` +
        "Définissez STRIPE_PRICE_<PLAN>_<CYCLE> dans vos variables d'environnement."
    );
  }

  // Reuse or create the Stripe Customer.
  const customers = await stripe.customers.list({ email: opts.userEmail, limit: 1 });
  const customer = customers.data[0] ?? (await stripe.customers.create({
    email: opts.userEmail,
    metadata: { userId: opts.userId },
  }));

  const session = await stripe.checkout.sessions.create({
    customer: customer.id,
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: opts.successUrl,
    cancel_url: opts.cancelUrl,
    allow_promotion_codes: true,
    subscription_data: {
      metadata: { userId: opts.userId, planId: opts.planId, cycle: opts.cycle },
      trial_period_days: 14,
    },
    client_reference_id: opts.userId,
  });

  return { url: session.url ?? opts.cancelUrl };
}

/** Create a Stripe Customer Portal session for self-service subscription management. */
export async function createPortalSession(opts: {
  userId: string;
  returnUrl: string;
}): Promise<{ url: string }> {
  const stripe = ensureStripe();
  const supabase = createAdminClient();
  if (!supabase) throw new StripeError("Base de données non configurée");

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", opts.userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single() as unknown as { data: { stripe_customer_id: string | null } | null };

  const customerId = subscription?.stripe_customer_id;
  if (!customerId) throw new StripeError("Aucun client Stripe trouvé");

  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: opts.returnUrl,
  });

  return { url: session.url };
}

/**
 * Sync a Stripe subscription into the Supabase `subscriptions` table.
 * Used by the webhook handler. Bypasses RLS via the admin client.
 */
export async function syncSubscriptionToSupabase(
  subscriptionId: string
): Promise<void> {
  const stripe = ensureStripe();
  const supabase = createAdminClient();
  if (!supabase) return;

  const sub = await stripe.subscriptions.retrieve(subscriptionId, {
    expand: ["default_payment_method", "customer"],
  });

  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const userId = sub.metadata.userId;
  if (!userId) return;

  const price = sub.items.data[0]?.price;
  const planId = (sub.metadata.planId ?? "free") as PlanId;
  const cycle = (sub.metadata.cycle ?? "monthly") as BillingCycle;
  const amount = price?.unit_amount ? price.unit_amount / 100 : 0;
  const status = String(sub.status);

  const { data: existing } = await supabase
    .from("subscriptions")
    .select("id")
    .eq("stripe_subscription_id", subscriptionId)
    .maybeSingle() as unknown as { data: { id: string } | null };

  const row = {
    user_id: userId,
    stripe_subscription_id: subscriptionId,
    stripe_customer_id: customerId,
    plan: planId,
    status,
    billing_cycle: cycle,
    amount,
    currency: (price?.currency ?? "eur").toUpperCase(),
    current_period_start: new Date((sub as unknown as { current_period_start: number }).current_period_start * 1000).toISOString(),
    current_period_end: new Date((sub as unknown as { current_period_end: number }).current_period_end * 1000).toISOString(),
    canceled_at: sub.canceled_at ? new Date(sub.canceled_at * 1000).toISOString() : null,
    trial_ends_at: sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null,
  };

  if (existing?.id) {
    await supabase.from("subscriptions").update(row).eq("id", existing.id);
  } else {
    await supabase.from("subscriptions").insert(row);
  }
}

/** Record a payment (from invoice.payment_succeeded). */
export async function recordPayment(invoice: Stripe.Invoice): Promise<void> {
  const supabase = createAdminClient();
  if (!supabase) return;

  const inv = invoice as unknown as {
    subscription?: string | null;
    payment_intent?: string | { id: string } | null;
    id: string;
    number: string | null;
    amount_paid: number;
    currency: string;
    status: string | null;
    due_date: number | null;
    invoice_pdf: string | null;
  };

  const subscriptionId = String(inv.subscription ?? "");
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("id")
    .eq("stripe_subscription_id", subscriptionId)
    .maybeSingle() as unknown as { data: { id: string } | null };
  if (!sub) return;

  const paymentIntent =
    typeof inv.payment_intent === "string"
      ? inv.payment_intent
      : inv.payment_intent?.id ?? null;

  await supabase.from("payments").insert({
    subscription_id: sub.id,
    stripe_payment_intent_id: paymentIntent,
    amount: inv.amount_paid / 100,
    currency: inv.currency.toUpperCase(),
    status: inv.status === "paid" ? "succeeded" : "pending",
    method: null,
  });

  // Also record the invoice.
  await supabase.from("invoices").upsert({
    subscription_id: sub.id,
    stripe_invoice_id: inv.id,
    number: inv.number ?? `INV-${inv.id.slice(-8)}`,
    amount: inv.amount_paid / 100,
    currency: inv.currency.toUpperCase(),
    status: inv.status === "paid" ? "paid" : "open",
    due_date: new Date((inv.due_date ?? 0) * 1000).toISOString(),
    paid_at: inv.status === "paid" ? new Date().toISOString() : null,
    download_url: inv.invoice_pdf,
  }, { onConflict: "stripe_invoice_id" });
}
