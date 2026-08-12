import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe/client";
import { env, isStripeConfigured } from "@/lib/env";
import { syncSubscriptionToSupabase, recordPayment } from "@/lib/stripe/service";
import type Stripe from "stripe";

export async function POST(request: NextRequest) {
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { success: false, error: "Signature Stripe manquante" },
      { status: 400 }
    );
  }

  // ---- Mock mode (no Stripe configured) ----
  if (!isStripeConfigured()) {
    return NextResponse.json({ success: true, received: true, mock: true });
  }

  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({ success: true, received: true, mock: true });
  }

  // ---- Verify the webhook signature ----
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      payload,
      signature,
      env.stripeWebhookSecret
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Signature invalide";
    return NextResponse.json(
      { success: false, error: `Signature Stripe invalide: ${message}` },
      { status: 400 }
    );
  }

  // ---- Route events to the appropriate handler ----
  try {
    switch (event.type) {
      // New subscription or renewal payment succeeded.
      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        const inv = invoice as unknown as { subscription?: string | null };
        if (inv.subscription) {
          await syncSubscriptionToSupabase(inv.subscription);
          await recordPayment(invoice);
        }
        break;
      }

      // Payment failed — Stripe marks the subscription past_due automatically.
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const inv = invoice as unknown as { subscription?: string | null };
        if (inv.subscription) {
          await syncSubscriptionToSupabase(inv.subscription);
        }
        break;
      }

      // Subscription created, upgraded, downgraded, or renewed.
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        await syncSubscriptionToSupabase(sub.id);
        break;
      }

      // Subscription canceled (immediately or at period end).
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await syncSubscriptionToSupabase(sub.id);
        break;
      }

      // Checkout completed — the subscription will arrive via the events above.
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const subId = session.subscription as string | null;
        if (subId) {
          await syncSubscriptionToSupabase(subId);
        }
        break;
      }

      default:
        // Unhandled event types are acknowledged without action.
        break;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur interne";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, received: true });
}
