import { NextRequest } from "next/server";
import { success } from "@/lib/api";
import { requireAdmin } from "@/lib/auth-api";
import { adminUsers } from "@/lib/mock-data";

export async function GET(request: NextRequest) {
  const authResult = requireAdmin(request);
  if (authResult instanceof Response) return authResult;

  return success(adminUsers);
}
