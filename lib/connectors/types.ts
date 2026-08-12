// Connector definition types — the contract every external-service connector
// implements so the Integrations Hub and Automation Engine can treat them
// uniformly.

import type { ConnectorCategory, ConnectorAction, ConnectorEvent } from "@/types/integrations";

export type { ConnectorAction, ConnectorEvent } from "@/types/integrations";

export interface ConnectorField {
  key: string;
  label: string;
  type: "text" | "textarea" | "select" | "boolean" | "number";
  required?: boolean;
  placeholder?: string;
  options?: { label: string; value: string }[];
  /** When true, the value is treated as a secret (masked in the UI). */
  secret?: boolean;
}

export interface ConnectorOAuthConfig {
  /** OAuth2 authorize URL. */
  authorizeUrl: string;
  /** OAuth2 token exchange URL. */
  tokenUrl: string;
  /** Space-separated scopes requested (OAuth standard format). */
  scopes: string;
  /** Env var name holding the client id (server-only). */
  clientIdEnv: string;
  /** Env var name holding the client secret (server-only). */
  clientSecretEnv: string;
}

export interface ConnectorDefinition {
  id: string;
  name: string;
  description: string;
  category: ConnectorCategory;
  /** Brand color used for logo backgrounds / accents. */
  color: string;
  /** Optional built-in SVG logo path or emoji fallback. */
  logoEmoji?: string;
  developer: string;
  websiteUrl?: string;
  documentationUrl?: string;
  /** Connection method supported by this connector. */
  connectionTypes: ("oauth2" | "api_key" | "webhook")[];
  /** OAuth config — present only when oauth2 is supported. */
  oauth?: ConnectorOAuthConfig;
  actions: ConnectorAction[];
  events: ConnectorEvent[];
  featured?: boolean;
}

export type ConnectorRegistry = Record<string, ConnectorDefinition>;
