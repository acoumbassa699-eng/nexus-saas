import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/env";
import { getConnector, exchangeCodeForToken } from "@/lib/connectors/oauth";
import { tokenEncryption } from "@/lib/connectors/crypto";

// GET /api/integrations/oauth/callback?connector=github&code=...&state=...
// Exchanges the authorization code for tokens and persists an encrypted
// oauth_connection row, then redirects back to the integrations hub.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const connectorId = searchParams.get("connector");
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:12000";

  if (errorParam) {
    return NextResponse.redirect(`${appUrl}/app/integrations?error=${encodeURIComponent(errorParam)}`);
  }
  if (!connectorId || !code || !state) {
    return NextResponse.redirect(`${appUrl}/app/integrations?error=missing_params`);
  }

  const connector = getConnector(connectorId);
  if (!connector) {
    return NextResponse.redirect(`${appUrl}/app/integrations?error=unknown_connector`);
  }

  // Verify the authenticated user.
  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(`${appUrl}/app/integrations?error=not_configured`);
  }
  const supabase = await createClient();
  const { data: session } = (await supabase?.auth.getUser()) ?? { data: null };
  if (!session?.user) {
    return NextResponse.redirect(`${appUrl}/app/integrations?error=unauthenticated`);
  }

  // Verify state contains the user id (set when starting the flow).
  const [stateUserId] = state.split(":");
  if (stateUserId !== session.user.id) {
    return NextResponse.redirect(`${appUrl}/app/integrations?error=state_mismatch`);
  }

  try {
    const tokenResponse = await exchangeCodeForToken(connector, code);
    if (!tokenResponse.access_token) {
      throw new Error("Aucun jeton d'accès retourné");
    }

    const admin = createAdminClient();
    if (!admin) throw new Error("Service admin indisponible");

    // Upsert integration row.
    const { data: existing } = await admin
      .from("integrations")
      .select("id")
      .eq("user_id", session.user.id)
      .eq("connector_id", connector.id)
      .maybeSingle();

    let integrationId = existing?.id as string | undefined;
    if (!integrationId) {
      const { data: created } = await admin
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
      integrationId = created?.id as string | undefined;
    } else {
      await admin.from("integrations").update({ status: "connected", updated_at: new Date().toISOString() }).eq("id", integrationId);
    }

    // Persist the encrypted oauth_connection.
    if (integrationId) {
      await admin.from("oauth_connections").insert({
        integration_id: integrationId,
        user_id: session.user.id,
        connection_type: "oauth2",
        scopes: connector.oauth?.scopes.split(" ") ?? [],
        access_token: tokenEncryption.encrypt(tokenResponse.access_token),
        refresh_token: tokenResponse.refresh_token ? tokenEncryption.encrypt(tokenResponse.refresh_token) : null,
        token_type: tokenResponse.token_type ?? "Bearer",
        expires_at: tokenResponse.expires_in
          ? new Date(Date.now() + tokenResponse.expires_in * 1000).toISOString()
          : null,
      });
    }

    return NextResponse.redirect(`${appUrl}/app/integrations?connected=${connector.id}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown";
    return NextResponse.redirect(`${appUrl}/app/integrations?error=${encodeURIComponent(message)}`);
  }
}
