import { NextRequest } from "next/server";
import { success, error } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { createPortalSession, StripeError } from "@/lib/stripe/service";
import { isStripeConfigured, env } from "@/lib/env";

export async function POST(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  // ---- Stripe mode ----
  if (isStripeConfigured()) {
    try {
      const { url } = await createPortalSession({
        userId: user.id,
        returnUrl: `${env.appUrl}/app/billing`,
      });
      return success({ url }, 200, "Portail client ouvert.");
    } catch (err) {
      const message = err instanceof StripeError ? err.message : "Erreur lors de l'ouverture du portail client.";
      return error(message, 400);
    }
  }

  // ---- Mock mode ----
  return success(
    { url: `${env.appUrl}/app/billing` },
    200,
    "Portail client ouvert."
  );
}
