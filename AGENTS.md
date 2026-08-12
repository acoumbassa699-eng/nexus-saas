# Nexus SaaS — Repository Memory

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
- **Mock mode** (default): no env vars set → uses `lib/mock-data.ts`. Routes return mock data. Cookie `nexus-session` for auth.
- **Production mode**: Supabase + Stripe env vars set → real auth, real DB, real payments.

Use `isSupabaseConfigured()` / `isStripeConfigured()` (from `lib/env.ts`) to branch. API routes follow the pattern: try real service, fall back to mock.

## Key file locations
- `lib/env.ts` — env validation + `isSupabaseConfigured()` / `isStripeConfigured()` helpers
- `lib/supabase/{server,client,admin}.ts` — three Supabase clients (cookie/browser/service-role)
- `lib/stripe/{client,plans,service}.ts` — Stripe SDK + plans config + checkout/portal/sync
- `lib/permissions/{index,guard}.ts` — SaaS entitlements (Free/Pro/Business/Enterprise) + server guards
- `lib/services/auth-supabase.ts` — auth service wrapper
- `lib/auth-api.ts` — mock auth helper for API routes (`requireUser`, `requireAdmin`)
- `lib/api.ts` — `success()` / `error()` / `validateBody()` response helpers
- `supabase/migrations/0001_init.sql` — full DB schema (11 tables, enums, RLS, triggers)
- `types/database.ts` — TS types for Supabase schema (PlanId, BillingCycle, etc.)
- `docs/integration-guide.md` — setup guide for Supabase + Stripe
- `middleware.ts` — Supabase session refresh + route protection (mock + Supabase modes)

## Build & test
- `npm run dev` → port 12000
- `npm run build` → production build (47 static pages)
- `npx tsc --noEmit` → type check (must be clean)
- Smoke test routes: `curl -s -o /dev/null -w '%{http_code}' http://localhost:12000/<path>`
  - Marketing/auth pages → 200; protected `/app/*` and `/admin` → 307 (redirect to login)

## Supabase type workaround
We use the untyped `createServerClient`/`createBrowserClient` (no `<Database>` generic) because the generated types weren't available. Query results need explicit casts via `as unknown as { data: {...} | null }`.

## Auth integration (live)
The app is now in **live Supabase mode** for auth/DB (`.env.local` configured).
- `lib/auth-client.ts` — client-side helpers (login/signup/forgotPassword/verifyEmail/logout/getCurrentUser) that POST to `/api/auth/*` routes. Works in both modes; the server route sets the session cookie.
- Frontend auth pages (`app/(auth)/*`) call these helpers instead of the old mock `setTimeout` flow.
- Dashboard topbar fetches the real profile via `/api/user` and displays the authenticated user's name/email/plan.
- `/api/user` queries the `subscriptions` table for the active plan (was hardcoded `"pro"`).
- Supabase uses magic-link email confirmation (not 6-digit codes); `verify-email` page is an info page linking to `/login`.
- Verified end-to-end: login form → session cookie → `/app/dashboard` → real profile shown.
- Stripe is still in mock mode (awaiting live keys).

## Integrations & Automation layer (new)
A universal integrations + automation layer added on top of the existing SaaS without touching existing features.
- `supabase/migrations/0002_integrations_automation.sql` — 8 new tables (`integrations`, `oauth_connections`, `integration_tokens`, `automation_workflows`, `workflow_steps`, `workflow_runs`, `execution_logs`, `marketplace_apps`), 8 enums, RLS on all tables, `increment_workflow_runs` RPC. **Applied to live Supabase** (project qcamtrarfeeewqwjmlgt).
- `types/integrations.ts` — canonical types (Integration, AutomationWorkflow, WorkflowStep, WorkflowRun, MarketplaceApp, ConnectorAction/Event/Field, enums).
- `lib/connectors/` — connector registry: ~25 connectors (GitHub, GitLab, Bitbucket, Google suite, Slack, Discord, Notion, Jira, Linear, social, AWS, Cloudflare, etc.). `registry.ts` (definitions), `types.ts` (contracts, imports action/event from `types/integrations.ts`), `oauth.ts` (authorize URL + token exchange + refresh), `crypto.ts` (token encryption with AES-256-GCM), `index.ts` (public barrel).
- `lib/automation/` — automation engine: `types.ts` (trigger/condition/action types, template engine `{{payload.x}}`, condition evaluator), `executor.ts` (runs a workflow: creates `workflow_runs` row, processes ordered steps, persists `execution_logs`, finalizes status — uses admin client to bypass RLS for webhook-triggered background execution), `index.ts` (barrel).
- `lib/integrations-mock-data.ts` — mock fallback data + `connectorBranding` (emoji/color lookup).
- API routes: `/api/integrations` (GET connected/available, POST connect via oauth2/api_key), `/api/integrations/[id]` (PATCH/DELETE), `/api/integrations/oauth/callback` (OAuth code exchange → persist encrypted token → redirect), `/api/automations` (GET/POST workflows), `/api/automations/[id]` (GET/PATCH/DELETE + POST to test-trigger), `/api/automations/[id]/runs` (execution history), `/api/marketplace` (public catalog read with category/q filters), `/api/webhooks/integrations/[connectorId]` (inbound webhook receiver — fire-and-forget execution).
- UI pages: `/app/integrations` (hub: stats, connected apps, available connectors with search), `/app/automations` (workflow list + detail with pipeline visualization + execution history + test/create/toggle/delete), `/marketplace` (public catalog: hero, featured, category filters, partner CTA).
- Sidebar: new "Automatisation" section (Intégrations, Automatisations) + Marketplace under Ressources.
- OAuth credentials per connector come from env vars named in each connector's `oauth.clientIdEnv`/`clientSecretEnv`; if unset, the connect endpoint returns 503 with a clear message (graceful, no crash).
- Token encryption: `lib/connectors/crypto.ts` uses AES-256-GCM with `ENCRYPTION_KEY` env var (32 bytes); falls back to a derived dev key if unset.
- **Important**: API route files can ONLY export HTTP methods (GET/POST/etc.) — no `export const _foo`. Next.js build rejects other exports from `route.ts`.
- **Important**: pages using `useSearchParams()` must wrap the consumer in `<Suspense>` for static prerendering.
- Toast system: `import { toast } from "@/hooks/use-toast"` with `{ title, description, variant }` (NOT sonner's `toast.success()`).

## Conventions
- French UI text throughout (toasts, labels, errors)
- Comments in English, only where non-obvious
- Commit message format: `feat: ...` / `fix: ...` / `refactor: ...`
- Git author: `openhands` / `openhands@all-hands.dev` (pre-configured)
