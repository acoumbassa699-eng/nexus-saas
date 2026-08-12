import { NextRequest } from "next/server";
import { success, error, validateBody } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";

interface CheckoutBody {
  planId: string;
  billingCycle: "monthly" | "annual";
}

export async function POST(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  const body = (await request.json().catch(() => null)) as CheckoutBody | null;
  if (!body) return error("Corps de requête invalide", 400);

  const { valid } = validateBody<CheckoutBody>(body, ["planId", "billingCycle"]);
  if (!valid) return error("planId et billingCycle sont requis", 422);

  if (!["free", "pro", "business", "enterprise"].includes(body.planId)) {
    return error("Plan invalide", 422);
  }

  // In production: create a Stripe Checkout Session and return its URL.
  return success(
    {
      url: `${process.env.NEXT_PUBLIC_APP_URL ?? "https://app.nexus.io"}/app/billing?status=pending`,
      planId: body.planId,
      billingCycle: body.billingCycle,
    },
    200,
    "Session de paiement créée."
  );
}
