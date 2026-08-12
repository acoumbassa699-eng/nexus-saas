import { NextRequest } from "next/server";
import { success, error } from "@/lib/api";
import { requireUser } from "@/lib/auth-api";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/env";
import { connectors } from "@/lib/connectors/registry";
import { buildAuthorizeUrl } from "@/lib/connectors/oauth";
import { mockIntegrations } from "@/lib/integrations-mock-data";
import type { Integration } from "@/types/integrations";

// GET /api/integrations — list connected + available connectors for the user.
export async function GET(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;

  const connected: Integration[] = [];
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const { data: session } = await supabase.auth.getUser();
      if (session?.user) {
        const { data } = await supabase
          .from("integrations")
          .select("*")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: false }) as unknown as { data: Integration[] | null };
        if (data) connected.push(...data);
      }
    }
  }

  // Degrade to mock when nothing is configured.
  if (connected.length === 0 && !isSupabaseConfigured()) {
    connected.push(...mockIntegrations);
  }

  const connectedIds = new Set(connected.map((c) => c.connectorId));
  const available = connectors
    .filter((c) => !connectedIds.has(c.id))
    .map((c) => ({ id: c.id, name: c.name, category: c.category, description: c.description, logoEmoji: c.logoEmoji, color: c.color }));

  return success({ connected, available, total: connectors.length });
}

// POST /api/integrations — initiate an OAuth flow or save an API key.
export async function POST(request: NextRequest) {
  const authResult = requireUser(request);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  const body = await request.json().catch(() => null);
  if (!body?.connectorId) return error("connectorId est requis", 422);

  const connector = connectors.find((c) => c.id === body.connectorId);
  if (!connector) return error("Connecteur introuvable", 404);

  // OAuth2 flow: return the authorize URL for the client to redirect to.
  if (body.type === "oauth2" || connector.connectionTypes.includes("oauth2")) {
    // PKCE-lite state: random + user id + connector id for verification on callback.
    const state = `${user.id}:${connector.id}:${Math.random().toString(36).slice(2)}`;
    const url = buildAuthorizeUrl(connector, state);
    if (!url) {
      return error(
        "OAuth non configuré pour ce connecteur. Ajoutez les identifiants client dans les variables d'environnement.",
        503
      );
    }
    return success({ authorizeUrl: url, connectorId: connector.id, state });
  }

  // API key flow: persist the integration + encrypted token directly.
  if (body.type === "api_key" || connector.connectionTypes.includes("api_key")) {
    if (!body.apiKey) return error("Clé API requise", 422);
    if (!isSupabaseConfigured()) {
      return success({ id: `int_${Date.now()}`, connectorId: connector.id, status: "connected" }, 201, "Intégration créée (mode démo).");
    }
    const admin = createAdminClient();
    if (!admin) return error("Service non configuré", 503);
    const supabase = await createClient();
    const { data: session } = (await supabase?.auth.getUser()) ?? { data: null };
    if (!session?.user) return error("Non authentifié", 401);

    const { tokenEncryption } = await import("@/lib/connectors/crypto");
    const { data: integration } = await admin
      .from("integrations")
      .insert({
        user_id: session.user.id,
        connector_id: connector.id,
        name: connector.name,
        category: connector.category,
        status: "connected",
      })
      .select("id")
      .single();

    if (integration) {
      await admin.from("integration_tokens").insert({
        integration_id: integration.id,
        user_id: session.user.id,
        token_key: "api_key",
        token_value: tokenEncryption.encrypt(body.apiKey),
      });
    }
    return success({ id: integration?.id, connectorId: connector.id, status: "connected" }, 201, "Intégration connectée avec succès.");
  }

  return error("Type de connexion non supporté", 422);
}
