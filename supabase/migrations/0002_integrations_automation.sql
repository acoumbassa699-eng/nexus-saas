-- ============================================================================
-- Nexus SaaS — Integrations & Automation layer (migration 0002)
-- Adds: integrations, oauth_connections, integration_tokens,
--       automation_workflows, workflow_steps, workflow_runs,
--       execution_logs, marketplace_apps.
-- All tables are linked to Supabase users (auth.uid()) and protected by RLS.
-- Run with: supabase db push
--   or paste into Supabase SQL Editor.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
do $$ begin
  create type integration_status as enum ('connected', 'disconnected', 'error', 'expired', 'pending');
exception when duplicate_object then null; end $$;

do $$ begin
  create type connection_type as enum ('oauth2', 'api_key', 'webhook', 'service_account');
exception when duplicate_object then null; end $$;

do $$ begin
  create type connector_category as enum (
    'development', 'google', 'social', 'communication', 'productivity', 'cloud'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type workflow_status as enum ('active', 'paused', 'draft', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type step_type as enum ('trigger', 'condition', 'action');
exception when duplicate_object then null; end $$;

do $$ begin
  create type run_status as enum ('success', 'failed', 'running', 'pending', 'skipped');
exception when duplicate_object then null; end $$;

do $$ begin
  create type log_level as enum ('info', 'warning', 'error', 'debug');
exception when duplicate_object then null; end $$;

do $$ begin
  create type marketplace_status as enum ('published', 'pending_review', 'draft', 'rejected');
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- integrations
-- One row per (user, connector) representing a configured integration.
-- ----------------------------------------------------------------------------
create table if not exists public.integrations (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  connector_id    text not null,
  name            text not null,
  category        connector_category not null default 'productivity',
  status          integration_status not null default 'disconnected',
  metadata        jsonb default '{}'::jsonb,
  last_synced_at  timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists idx_integrations_user on public.integrations(user_id);
create index if not exists idx_integrations_user_connector on public.integrations(user_id, connector_id);
create unique index if not exists uniq_integrations_user_connector
  on public.integrations(user_id, connector_id);

-- ----------------------------------------------------------------------------
-- oauth_connections
-- OAuth credential records for an integration (authorization code flow).
-- Tokens are stored encrypted via application-level encryption (see
-- lib/connectors/crypto) — the access_token/refresh_token columns hold
-- ciphertext, never plaintext.
-- ----------------------------------------------------------------------------
create table if not exists public.oauth_connections (
  id                uuid primary key default uuid_generate_v4(),
  integration_id    uuid not null references public.integrations(id) on delete cascade,
  user_id           uuid not null references auth.users(id) on delete cascade,
  connection_type   connection_type not null default 'oauth2',
  external_account_id   text,
  external_account_name text,
  external_account_email text,
  scopes            text[] not null default '{}',
  access_token      text,   -- encrypted ciphertext
  refresh_token     text,   -- encrypted ciphertext
  token_type        text default 'Bearer',
  expires_at        timestamptz,
  metadata          jsonb default '{}'::jsonb,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists idx_oauth_integration on public.oauth_connections(integration_id);
create index if not exists idx_oauth_user on public.oauth_connections(user_id);

-- ----------------------------------------------------------------------------
-- integration_tokens
-- Non-OAuth credentials (API keys, webhook secrets). Encrypted ciphertext only.
-- ----------------------------------------------------------------------------
create table if not exists public.integration_tokens (
  id              uuid primary key default uuid_generate_v4(),
  integration_id  uuid not null references public.integrations(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,
  token_key       text not null,
  token_value     text not null,   -- encrypted ciphertext
  metadata        jsonb default '{}'::jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists idx_tokens_integration on public.integration_tokens(integration_id);
create index if not exists idx_tokens_user on public.integration_tokens(user_id);

-- ----------------------------------------------------------------------------
-- automation_workflows
-- A user-defined workflow: trigger -> condition(s) -> action(s).
-- ----------------------------------------------------------------------------
create table if not exists public.automation_workflows (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  name          text not null,
  description    text,
  status        workflow_status not null default 'draft',
  trigger_connector_id  text,
  trigger_event_type    text,
  config        jsonb default '{}'::jsonb,
  run_count     integer not null default 0,
  last_run_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists idx_workflows_user on public.automation_workflows(user_id);
create index if not exists idx_workflows_status on public.automation_workflows(status);

-- ----------------------------------------------------------------------------
-- workflow_steps
-- Ordered steps within a workflow (trigger / condition / action).
-- ----------------------------------------------------------------------------
create table if not exists public.workflow_steps (
  id            uuid primary key default uuid_generate_v4(),
  workflow_id   uuid not null references public.automation_workflows(id) on delete cascade,
  user_id       uuid not null references auth.users(id) on delete cascade,
  step_type     step_type not null,
  connector_id  text,
  event_type    text,
  action_type   text,
  position      integer not null default 0,
  config        jsonb default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists idx_steps_workflow on public.workflow_steps(workflow_id);
create index if not exists idx_steps_position on public.workflow_steps(workflow_id, position);

-- ----------------------------------------------------------------------------
-- workflow_runs
-- Execution history for each workflow run.
-- ----------------------------------------------------------------------------
create table if not exists public.workflow_runs (
  id            uuid primary key default uuid_generate_v4(),
  workflow_id   uuid not null references public.automation_workflows(id) on delete cascade,
  user_id       uuid not null references auth.users(id) on delete cascade,
  status       run_status not null default 'pending',
  trigger_payload  jsonb default '{}'::jsonb,
  error_message    text,
  duration_ms      integer,
  started_at       timestamptz not null default now(),
  completed_at     timestamptz
);

create index if not exists idx_runs_workflow on public.workflow_runs(workflow_id);
create index if not exists idx_runs_user on public.workflow_runs(user_id);
create index if not exists idx_runs_status on public.workflow_runs(status);
create index if not exists idx_runs_started on public.workflow_runs(started_at desc);

-- ----------------------------------------------------------------------------
-- execution_logs
-- Detailed step-level logs for a run (insert-only, never mutated).
-- ----------------------------------------------------------------------------
create table if not exists public.execution_logs (
  id            uuid primary key default uuid_generate_v4(),
  run_id        uuid not null references public.workflow_runs(id) on delete cascade,
  workflow_id   uuid references public.automation_workflows(id) on delete cascade,
  user_id       uuid references auth.users(id) on delete cascade,
  step_id       uuid references public.workflow_steps(id) on delete set null,
  level         log_level not null default 'info',
  message       text not null,
  payload       jsonb default '{}'::jsonb,
  created_at    timestamptz not null default now()
);

create index if not exists idx_logs_run on public.execution_logs(run_id);
create index if not exists idx_logs_created on public.execution_logs(created_at desc);

-- ----------------------------------------------------------------------------
-- marketplace_apps
-- Catalog of installable integration apps (built-in + future partner apps).
-- Visible to all authenticated users (read-only); managed by service role.
-- ----------------------------------------------------------------------------
create table if not exists public.marketplace_apps (
  id            uuid primary key default uuid_generate_v4(),
  connector_id  text not null unique,
  name          text not null,
  description   text,
  category      connector_category not null default 'productivity',
  logo_url      text,
  developer     text,
  website_url   text,
  documentation_url text,
  scopes        text[] not null default '{}',
  actions       jsonb default '[]'::jsonb,
  events        jsonb default '[]'::jsonb,
  popularity    integer not null default 0,
  featured      boolean not null default false,
  status        marketplace_status not null default 'published',
  created_at    timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists idx_apps_category on public.marketplace_apps(category);
create index if not exists idx_apps_featured on public.marketplace_apps(featured);
create index if not exists idx_apps_status on public.marketplace_apps(status);

-- ============================================================================
-- updated_at triggers for new tables
-- ============================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'integrations','oauth_connections','integration_tokens',
    'automation_workflows','workflow_steps','marketplace_apps'
  ] loop
    execute format('drop trigger if exists set_updated_at on public.%I;', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at();', t);
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- RPC: atomically increment a workflow's run_count (called by the executor).
-- ----------------------------------------------------------------------------
create or replace function public.increment_workflow_runs(wf_id uuid)
returns void
language sql
security definer set search_path = public
as $$
  update public.automation_workflows
  set run_count = run_count + 1
  where id = wf_id;
$$;

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.integrations         enable row level security;
alter table public.oauth_connections    enable row level security;
alter table public.integration_tokens   enable row level security;
alter table public.automation_workflows enable row level security;
alter table public.workflow_steps       enable row level security;
alter table public.workflow_runs        enable row level security;
alter table public.execution_logs       enable row level security;
alter table public.marketplace_apps     enable row level security;

-- Integrations: a user sees/manages only their own.
drop policy if exists "integrations_own" on public.integrations;
create policy "integrations_own" on public.integrations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- OAuth connections: owned by the integration owner (which is the user).
drop policy if exists "oauth_own" on public.oauth_connections;
create policy "oauth_own" on public.oauth_connections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Integration tokens: owned by the user.
drop policy if exists "tokens_own" on public.integration_tokens;
create policy "tokens_own" on public.integration_tokens
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Workflows: a user sees/manages only their own.
drop policy if exists "workflows_own" on public.automation_workflows;
create policy "workflows_own" on public.automation_workflows
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Workflow steps: visible/editable to the workflow owner.
drop policy if exists "steps_own" on public.workflow_steps;
create policy "steps_own" on public.workflow_steps
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Workflow runs: visible to the workflow owner.
drop policy if exists "runs_own" on public.workflow_runs;
create policy "runs_own" on public.workflow_runs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Execution logs: insert-only for the owner (no update/delete), own rows selectable.
drop policy if exists "logs_select_own" on public.execution_logs;
create policy "logs_select_own" on public.execution_logs
  for select using (auth.uid() = user_id or user_id is null);

drop policy if exists "logs_insert_own" on public.execution_logs;
create policy "logs_insert_own" on public.execution_logs
  for insert with check (auth.uid() = user_id or user_id is null);

-- Marketplace apps: readable by any authenticated user (catalog browsing).
drop policy if exists "apps_select_auth" on public.marketplace_apps;
create policy "apps_select_auth" on public.marketplace_apps
  for select using (auth.uid() is not null);

-- ============================================================================
-- Notes
-- ============================================================================
-- OAuth/token writes and webhook-triggered workflow executions use the
-- service-role admin client (lib/supabase/admin.ts) which bypasses RLS,
-- so background jobs and external callbacks can write safely.
-- Sensitive token columns (access_token, refresh_token, token_value) always
-- hold application-encrypted ciphertext — never plaintext secrets.
-- ============================================================================
