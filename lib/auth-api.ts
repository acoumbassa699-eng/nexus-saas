import { NextRequest } from "next/server";
import { error } from "@/lib/api";

// Mock auth layer — in production replace with real JWT/session verification.
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  plan: string;
}

export function getUser(_request: NextRequest): AuthUser | null {
  // In production: verify the session cookie / JWT and return the user.
  // For the demo we return a mock authenticated user.
  return {
    id: "usr_1",
    email: "alex.durand@nexus-saas.com",
    name: "Alex Durand",
    role: "owner",
    plan: "pro",
  };
}

export function requireUser(request: NextRequest): AuthUser | Response {
  const user = getUser(request);
  if (!user) {
    return error("Non authentifié", 401);
  }
  return user;
}

export function requireAdmin(request: NextRequest): AuthUser | Response {
  const result = requireUser(request);
  if (result instanceof Response) return result;
  if (result.role !== "owner" && result.role !== "admin") {
    return error("Accès administrateur requis", 403);
  }
  return result;
}
