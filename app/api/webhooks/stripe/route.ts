import { NextRequest, NextResponse } from "next/server";

// Stripe webhook handler.
// In production:
//   1. Set STRIPE_WEBHOOK_SECRET in env.
//   2. Verify the signature with stripe.webhooks.constructEvent.
//   3. Handle events: checkout.session.completed, invoice.paid,
//      customer.subscription.updated/deleted.
export async function POST(request: NextRequest) {
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { success: false, error: "Signature Stripe manquante" },
      { status: 400 }
    );
  }

  // const event = stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  // Handle event types...
  void payload;

  return NextResponse.json({ success: true, received: true });
}
