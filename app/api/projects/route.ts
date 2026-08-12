import { NextRequest } from "next/server";
import { success, error } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { projects } from "@/lib/mock-data";

export async function GET(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  return success(projects);
}

export async function POST(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  const body = await request.json().catch(() => null);
  if (!body?.name) return error("Le nom du projet est requis", 422);

  // In production: persist to DB.
  return success(
    {
      id: `prj_${Date.now()}`,
      name: body.name,
      description: body.description ?? "",
      status: "active",
      progress: 0,
      memberCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    201,
    "Projet créé avec succès."
  );
}
