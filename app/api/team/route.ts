import { NextRequest } from "next/server";
import { success, error, validateBody } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { teamMembers } from "@/lib/mock-data";
import { isValidEmail } from "@/lib/utils";

interface InviteBody {
  email: string;
  role?: string;
}

export async function GET(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  return success(teamMembers);
}

export async function POST(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  const body = (await request.json().catch(() => null)) as InviteBody | null;
  if (!body) return error("Corps de requête invalide", 400);

  const { valid } = validateBody<InviteBody>(body, ["email"]);
  if (!valid) return error("Email requis", 422);
  if (!isValidEmail(body.email)) return error("Email invalide", 422);

  const role = body.role ?? "member";
  if (!["admin", "member", "viewer"].includes(role)) {
    return error("Rôle invalide", 422);
  }

  return success(
    { email: body.email, role, status: "invited" },
    201,
    `Invitation envoyée à ${body.email}.`
  );
}
