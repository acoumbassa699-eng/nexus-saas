import { env } from "@/lib/env";
import { connectorMap } from "./registry";
import { tokenEncryption } from "./crypto";
import type { ConnectorDefinition } from "./types";

const REDIRECT_PATH = "/api/integrations/oauth/callback";

/** Build the absolute redirect URI for OAuth callbacks. */
export function getRedirectUri(connectorId: string): string {
  return `${env.appUrl}${REDIRECT_PATH}?connector=${encodeURIComponent(connectorId)}`;
}

/** Build the authorize URL the user is redirected to. */
export function buildAuthorizeUrl(
  connector: ConnectorDefinition,
  state: string
): string | null {
  if (!connector.oauth) return null;
  const clientId = process.env[connector.oauth.clientIdEnv];
  if (!clientId) return null;

  const redirectUri = getRedirectUri(connector.id);
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    state,
    scope: connector.oauth.scopes,
  });
  return `${connector.oauth.authorizeUrl}?${params.toString()}`;
}

/** Whether OAuth credentials are configured for a connector. */
export function isConnectorConfigured(connector: ConnectorDefinition): boolean {
  if (connector.connectionTypes.includes("oauth2") && connector.oauth) {
    return Boolean(
      process.env[connector.oauth.clientIdEnv] &&
        process.env[connector.oauth.clientSecretEnv]
    );
  }
  // api_key / webhook connectors are configured per-connection at connect time
  return connector.connectionTypes.includes("api_key") || connector.connectionTypes.includes("webhook");
}

export interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  token_type?: string;
  expires_in?: number;
  scope?: string;
  raw?: Record<string, unknown>;
}

/** Exchange an authorization code for tokens. */
export async function exchangeCodeForToken(
  connector: ConnectorDefinition,
  code: string
): Promise<TokenResponse> {
  if (!connector.oauth) throw new Error("Le connecteur ne supporte pas OAuth2");
  const clientId = process.env[connector.oauth.clientIdEnv];
  const clientSecret = process.env[connector.oauth.clientSecretEnv];
  if (!clientId || !clientSecret) {
    throw new Error("Identifiants OAuth manquants pour ce connecteur");
  }

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: getRedirectUri(connector.id),
    client_id: clientId,
    client_secret: clientSecret,
  });

  const res = await fetch(connector.oauth.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Échange de token échoué (${res.status}): ${text.slice(0, 200)}`);
  }

  const data = (await res.json()) as Record<string, unknown>;
  return {
    access_token: String(data.access_token ?? ""),
    refresh_token: data.refresh_token ? String(data.refresh_token) : undefined,
    token_type: data.token_type ? String(data.token_type) : "Bearer",
    expires_in: data.expires_in ? Number(data.expires_in) : undefined,
    scope: data.scope ? String(data.scope) : undefined,
    raw: data,
  };
}

/** Refresh an expired access token. */
export async function refreshAccessToken(
  connector: ConnectorDefinition,
  encryptedRefreshToken: string
): Promise<TokenResponse | null> {
  if (!connector.oauth) return null;
  const refreshToken = tokenEncryption.decrypt(encryptedRefreshToken);
  if (!refreshToken) return null;
  const clientId = process.env[connector.oauth.clientIdEnv];
  const clientSecret = process.env[connector.oauth.clientSecretEnv];
  if (!clientId || !clientSecret) return null;

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
  });

  const res = await fetch(connector.oauth.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body,
  });

  if (!res.ok) return null;
  const data = (await res.json()) as Record<string, unknown>;
  return {
    access_token: String(data.access_token ?? ""),
    refresh_token: data.refresh_token ? String(data.refresh_token) : undefined,
    token_type: data.token_type ? String(data.token_type) : "Bearer",
    expires_in: data.expires_in ? Number(data.expires_in) : undefined,
    raw: data,
  };
}

/** Get a connector definition by id (or null). */
export function getConnector(connectorId: string): ConnectorDefinition | null {
  return connectorMap[connectorId] ?? null;
}
