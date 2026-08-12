import { NextRequest } from "next/server";
import { success, error } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/env";

interface Params {
  params: { id: string };
}

// DELETE /api/integrations/[id] — disconnect & remove an integration.
export async function DELETE(request: NextRequest, { params }: Params) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  if (!isSupabaseConfigured()) {
    return success({ id: params.id }, 200, "Intégration supprimée (mode démo).");
  }

  const supabase = await createClient();
  const { data: session } = (await supabase?.auth.getUser()) ?? { data: null };
  if (!session?.user) return error("Non authentifié", 401);

  const admin = createAdminClient();
  if (!admin) return error("Service non configuré", 503);

  // Cascade deletes oauth_connections + integration_tokens (FK on delete cascade).
  const { error: dbError } = await admin
    .from("integrations")
    .delete()
    .eq("id", params.id)
    .eq("user_id", session.user.id);

  if (dbError) return error("Échec de la suppression de l'intégration", 500);

  return success({ id: params.id }, 200, "Intégration déconnectée avec succès.");
}

// PATCH /api/integrations/[id] — update status/metadata.
export async function PATCH(request: NextRequest, { params }: Params) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  const body = await request.json().catch(() => null);
  if (!body) return error("Corps de requête invalide", 422);

  if (!isSupabaseConfigured()) {
    return success({ id: params.id, ...body }, 200, "Intégration mise à jour (mode démo).");
  }

  const supabase = await createClient();
  const { data: session } = (await supabase?.auth.getUser()) ?? { data: null };
  if (!session?.user) return error("Non authentifié", 401);

  const admin = createAdminClient();
  if (!admin) return error("Service non configuré", 503);

  const updates: Record<string, unknown> = {};
  if (body.status) updates.status = body.status;
  if (body.metadata) updates.metadata = body.metadata;
  if (body.lastSyncedAt) updates.last_synced_at = body.lastSyncedAt;

  const { data, error: dbError } = await admin
    .from("integrations")
    .update(updates)
    .eq("id", params.id)
    .eq("user_id", session.user.id)
    .select("*")
    .single();

  if (dbError) return error("Échec de la mise à jour", 500);
  return success(data, 200, "Intégration mise à jour.");
}
