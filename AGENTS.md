# Nexus SaaS ‚Äî Repository Memory

## Project overview
Nexus is a production-grade SaaS platform (French UI) built with Next.js App Router, TypeScript, Tailwind, shadcn/ui. Premium dark design system. Marketing site + auth + dashboard + admin.

## Tech stack
- **Framework**: Next.js 14.2.5 (App Router) on port 12000 (`npm run dev`)
- **UI**: Tailwind CSS + shadcn/ui (Radix primitives) + lucide-react icons
- **Auth/DB**: Supabase (`@supabase/ssr`, `@supabase/supabase-js`) with mock fallback
- **Payments**: Stripe (`stripe` server SDK) with mock fallback
- **TypeScript**: strict mode, `npx tsc --noEmit` must pass before commits

## Dual-mode architecture (IMPORTANT)
The app runs in two modes:
- **Mock mode** (default): no env vars set ‚Üí uses `lib/mock-data.ts`. Routes return mock data. Cookie `nexus-session` for auth.
- **Production mode**: Supabase + Stripe env vars set ‚Üí real auth, real DB, real payments.

Use `isSupabaseConfigured()` / `isStripeConfigured()` (from `lib/env.ts`) to branch. API routes follow the pattern: try real service, fall back to mock.

## Key file locations
- `lib/env.ts` ‚Äî env validation + `isSupabaseConfigured()` / `isStripeConfigured()` helpers
- `lib/supabase/{server,client,admin}.ts` ‚Äî three Supabase clients (cookie/browser/service-role)
- `lib/stripe/{client,plans,service}.ts` ‚Äî Stripe SDK + plans config + checkout/portal/sync
- `lib/permissions/{index,guard}.ts` ‚Äî SaaS entitlements (Free/Pro/Business/Enterprise) + server guards
- `lib/services/auth-supabase.ts` ‚Äî auth service wrapper
- `lib/auth-api.ts` ‚Äî mock auth helper for API routes (`requireUser`, `requireAdmin`)
- `lib/api.ts` ‚Äî `success()` / `error()` / `validateBody()` response helpers
- `supabase/migrations/0001_init.sql` ‚Äî full DB schema (11 tables, enums, RLS, triggers)
- `types/database.ts` ‚Äî TS types for Supabase schema (PlanId, BillingCycle, etc.)
- `docs/integration-guide.md` ‚Äî setup guide for Supabase + Stripe
- `middleware.ts` ‚Äî Supabase session refresh + route protection (mock + Supabase modes)

## Build & test
- `npm run dev` ‚Üí port 12000
- `npm run build` ‚Üí production build (47 static pages)
- `npx tsc --noEmit` ‚Üí type check (must be clean)
- Smoke test routes: `curl -s -o /dev/null -w '%{http_code}' http://localhost:12000/<path>`
  - Marketing/auth pages ‚Üí 200; protected `/app/*` and `/admin` ‚Üí 307 (redirect to login)

## Supabase type workaround
We use the untyped `createServerClient`/`createBrowserClient` (no `<Database>` generic) because the generated types weren't available. Query results need explicit casts via `as unknown as { data: {...} | null }`.

## Auth integration (live)
The app is now in **live Supabase mode** for auth/DB (`.env.local` configured).
- `lib/auth-client.ts` ‚Äî client-side helpers (login/signup/forgotPassword/verifyEmail/logout/getCurrentUser) that POST to `/api/auth/*` routes. Works in both modes; the server route sets the session cookie.
- Frontend auth pages (`app/(auth)/*`) call these helpers instead of the old mock `setTimeout` flow.
- Dashboard topbar fetches the real profile via `/api/user` and displays the authenticated user's name/email/plan.
- `/api/user` queries the `subscriptions` table for the active plan (was hardcoded `"pro"`).
- Supabase uses magic-link email confirmation (not 6-digit codes); `verify-email` page is an info page linking to `/login`.
- Verified end-to-end: login form ‚Üí session cookie ‚Üí `/app/dashboard` ‚Üí real profile shown.
- Stripe is still in mock mode (awaiting live keys).

## Integrations & Automation layer (new)
A universal integrations + automation layer added on top of the existing SaaS without touching existing features.
- `supabase/migrations/0002_integrations_automation.sql` ‚Äî 8 new tables (`integrations`, `oauth_connections`, `integration_tokens`, `automation_workflows`, `workflow_steps`, `workflow_runs`, `execution_logs`, `marketplace_apps`), 8 enums, RLS on all tables, `increment_workflow_runs` RPC. **Applied to live Supabase** (project qcamtrarfeeewqwjmlgt).
- `types/integrations.ts` ‚Äî canonical types (Integration, AutomationWorkflow, WorkflowStep, WorkflowRun, MarketplaceApp, ConnectorAction/Event/Field, enums).
- `lib/connectors/` ‚Äî connector registry: ~25 connectors (GitHub, GitLab, Bitbucket, Google suite, Slack, Discord, Notion, Jira, Linear, social, AWS, Cloudflare, etc.). `registry.ts` (definitions), `types.ts` (contracts, imports action/event from `types/integrations.ts`), `oauth.ts` (authorize URL + token exchange + refresh), `crypto.ts` (token encryption with AES-256-GCM), `index.ts` (public barrel).
- `lib/automation/` ‚Äî automation engine: `types.ts` (trigger/condition/action types, template engine `{{payload.x}}`, condition evaluator), `executor.ts` (runs a workflow: creates `workflow_runs` row, processes ordered steps, persists `execution_logs`, finalizes status ‚Äî uses admin client to bypass RLS for webhook-triggered background execution), `index.ts` (barrel).
- `lib/integrations-mock-data.ts` ‚Äî mock fallback data + `connectorBranding` (emoji/color lookup).
- API routes: `/api/integrations` (GET connected/available, POST connect via oauth2/api_key), `/api/integrations/[id]` (PATCH/DELETE), `/api/integrations/oauth/callback` (OAuth code exchange ‚Üí persist encrypted token ‚Üí redirect), `/api/automations` (GET/POST workflows), `/api/automations/[id]` (GET/PATCH/DELETE + POST to test-trigger), `/api/automations/[id]/runs` (execution history), `/api/marketplace` (public catalog read with category/q filters), `/api/webhooks/integrations/[connectorId]` (inbound webhook receiver ‚Äî fire-and-forget execution).
- UI pages: `/app/integrations` (hub: stats, connected apps, available connectors with search), `/app/automations` (workflow list + detail with pipeline visualization + execution history + test/create/toggle/delete), `/marketplace` (public catalog: hero, featured, category filters, partner CTA).
- Sidebar: new "Automatisation" section (Int√©grations, Automatisations) + Marketplace under Ressources.
- OAuth credentials per connector come from env vars named in each connector's `oauth.clientIdEnv`/`clientSecretEnv`; if unset, the connect endpoint returns 503 with a clear message (graceful, no crash).
- Token encryption: `lib/connectors/crypto.ts` uses AES-256-GCM with `ENCRYPTION_KEY` env var (32 bytes); falls back to a derived dev key if unset.
- **Important**: API route files can ONLY export HTTP methods (GET/POST/etc.) ‚Äî no `export const _foo`. Next.js build rejects other exports from `route.ts`.
- **Important**: pages using `useSearchParams()` must wrap the consumer in `<Suspense>` for static prerendering.
- Toast system: `import { toast } from "@/hooks/use-toast"` with `{ title, description, variant }` (NOT sonner's `toast.success()`).

## n8n automation engine (Mission 4)
An n8n-based execution layer added on top of the existing automation, WITHOUT removing existing features. The custom executor stays as a fallback.
- `lib/n8n/client.ts` — n8n REST API client (server-only, reads `N8N_BASE_URL`/`N8N_API_KEY` from `lib/env.ts`): `pingN8n`, `createWorkflow`, `updateWorkflow`, `getWorkflow`, `activateWorkflow`/`deactivateWorkflow`, `deleteWorkflow`, `runWorkflow` (POST `/executions/run`), `getExecution`, `listExecutions`. Statuses mapped from n8n → our `RunStatus`.
- `lib/n8n/translator.ts` — `translateToN8n(name, steps)`: converts our `WorkflowStep[]` → n8n workflow JSON (`{ name, nodes, connections }`). Maps each connector id → n8n node type (trigger vs action variant); unmapped connectors fall back to generic Webhook/HTTP Request nodes. Conditions → n8n IF nodes. Connections chain node[i]→node[i+1].
- `lib/n8n/index.ts` — public barrel.
- `lib/automation/engine.ts` — `runWorkflowViaEngine()`: dispatches a run to n8n when `isN8nConfigured()` AND the workflow has a stored `n8n_workflow_id`; otherwise calls the built-in `executeWorkflow`. n8n runs are mirrored into `workflow_runs`/`execution_logs` for unified history. Polls the n8n execution until terminal (~10s timeout). `mapN8nStatus` maps statuses; n8n start failure → graceful fallback to built-in engine.
- `lib/automation/quota.ts` — server-side quota helpers: `getAutomationUsage`/`bumpWorkflowCreated`/`bumpExecutionRun` call the `get_automation_usage`/`bump_automation_usage` RPCs (migration 0003) via the admin client (bypasses RLS — used by engine + API).
- `lib/ai/workflow-generator.ts` — natural-language → WorkflowStep[] suggestion. Currently a deterministic keyword-based parser (recognizes French trigger/action phrases, maps to connector registry). Function signature is LLM-ready: when `OPENAI_API_KEY` is set, `isAiWorkflowGeneratorAvailable()` returns true and the implementation can swap to an LLM call with identical I/O. Pro+ gated via `hasFeature(plan, "aiWorkflowGenerator")`.
- `lib/permissions/index.ts` — `PlanLimits` extended with `automationWorkflows` + `automationExecutionsPerMonth` (free: 5/100, pro: 50/5000, business/enterprise: unlimited). `withinLimit()` + new `Feature` values `automation`/`aiWorkflowGenerator`.
- `supabase/migrations/0003_n8n_engine.sql` — adds `automation_workflows.n8n_workflow_id` column (links our workflow → its n8n counterpart) + `automation_usage` table (monthly per-user quota counters) + `bump_automation_usage`/`get_automation_usage` RPCs (SECURITY DEFINER). **Applied to live Supabase** (project qcamtrarfeeewqwjmlgt) via `supabase db push --linked`. Uses `gen_random_uuid()` (pgcrypto) not `uuid_generate_v4()` (Supabase default search path doesn't expose uuid-ossp).
- API routes: `/api/automations` (POST now quota-checks + creates n8n counterpart when configured), `/api/automations/[id]` (PATCH syncs activate/deactivate/steps to n8n; POST runs via `runWorkflowViaEngine` with quota check), `/api/automations/engine` (GET reports active backend + n8n reachability — no secrets), `/api/automations/generate-from-text` (POST AI workflow suggestion, Pro+ gated).
- UI: `/app/automations` — workflow builder modal (`components/dashboard/workflow-builder.tsx`) with AI text→workflow generator, step editor (trigger/condition/action, connector+event/action pickers), engine status badge (n8n vs local). Admin `/admin/settings` → "Automatisations" tab shows live engine status + config doc.
- **Graceful degradation**: n8n is optional. When `N8N_BASE_URL`/`N8N_API_KEY` unset → built-in engine. When n8n configured but unreachable → built-in engine. Existing Supabase auth, Stripe billing, dashboard, permissions, DB schema all untouched.

## Conventions
- French UI text throughout (toasts, labels, errors)
- Comments in English, only where non-obvious
- Commit message format: `feat: ...` / `fix: ...` / `refactor: ...`
- Git author: `openhands` / `openhands@all-hands.dev` (pre-configured)
