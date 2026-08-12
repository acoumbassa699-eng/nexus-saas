import { NextRequest } from "next/server";
import { success, error } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { currentUser } from "@/lib/mock-data";

export async function GET(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  return success(currentUser);
}
