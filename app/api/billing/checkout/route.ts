import { NextRequest } from "next/server";
import { success, error, validateBody } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { createCheckoutSession, StripeError } from "@/lib/stripe/service";
import { isStripeConfigured } from "@/lib/env";
import { env } from "@/lib/env";

interface CheckoutBody {
  planId: string;
  billingCycle: "monthly" | "annual";
}

export async function POST(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  const body = (await request.json().catch(() => null)) as CheckoutBody | null;
  if (!body) return error("Corps de requête invalide", 400);

  const { valid } = validateBody<CheckoutBody>(body, ["planId", "billingCycle"]);
  if (!valid) return error("planId et billingCycle sont requis", 422);

  if (!["free", "pro", "business", "enterprise"].includes(body.planId)) {
    return error("Plan invalide", 422);
  }

  // ---- Stripe mode ----
  if (isStripeConfigured()) {
    try {
      const { url } = await createCheckoutSession({
        userId: user.id,
        userEmail: user.email,
        planId: body.planId as never,
        cycle: body.billingCycle as never,
        successUrl: `${env.appUrl}/app/billing?status=success`,
        cancelUrl: `${env.appUrl}/app/billing?status=canceled`,
      });
      return success({ url, planId: body.planId, billingCycle: body.billingCycle }, 200, "Session de paiement créée.");
    } catch (err) {
      const message = err instanceof StripeError ? err.message : "Erreur lors de la création de la session de paiement.";
      return error(message, 400);
    }
  }

  // ---- Mock mode ----
  return success(
    {
      url: `${env.appUrl}/app/billing?status=pending`,
      planId: body.planId,
      billingCycle: body.billingCycle,
    },
    200,
    "Session de paiement créée."
  );
}
