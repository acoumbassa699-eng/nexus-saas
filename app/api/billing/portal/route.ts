import { NextRequest } from "next/server";
import { success } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";

export async function POST(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  // In production: create a Stripe Customer Portal session.
  return success(
    {
      url: `${process.env.NEXT_PUBLIC_APP_URL ?? "https://app.nexus.io"}/app/billing`,
    },
    200,
    "Portail client ouvert."
  );
}
