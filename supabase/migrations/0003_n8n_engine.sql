-- ============================================================================
-- Nexus SaaS — n8n automation engine integration (migration 0003)
-- Adds: n8n_workflow_id column on automation_workflows (links our workflow
--       to its n8n counterpart), and an automation_usage table for monthly
--       quota tracking (workflow count + execution count per user).
-- All tables are linked to Supabase users (auth.uid()) and protected by RLS.
-- Run with: supabase db push
--   or paste into Supabase SQL Editor.
-- ============================================================================

-- Ensure uuid generation is available (idempotent — safe to re-run).
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Note: we use gen_random_uuid() (pgcrypto) instead of uuid_generate_v4()
-- because Supabase exposes it in the default search path.

-- ----------------------------------------------------------------------------
-- automation_workflows.n8n_workflow_id
-- When n8n is configured, the connect/sync layer stores the n8n workflow id
-- here so the engine can dispatch runs to n8n (NULL = run via built-in engine).
-- ----------------------------------------------------------------------------
alter table public.automation_workflows
  add column if not exists n8n_workflow_id text;

create index if not exists idx_workflows_n8n on public.automation_workflows(n8n_workflow_id)
  where n8n_workflow_id is not null;

-- ----------------------------------------------------------------------------
-- automation_usage
-- Monthly per-user quota counters for automation (workflows created, runs
-- executed). One row per (user, month). Idempotent upsert via the
-- bump_automation_usage RPC below.
-- ----------------------------------------------------------------------------
create table if not exists public.automation_usage (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users(id) on delete cascade,
  month               text not null,            -- 'YYYY-MM'
  workflows_created   integer not null default 0,
  executions_run      integer not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  unique (user_id, month)
);

create index if not exists idx_automation_usage_user on public.automation_usage(user_id);
create index if not exists idx_automation_usage_month on public.automation_usage(user_id, month);

-- updated_at trigger
drop trigger if exists set_updated_at on public.automation_usage;
create trigger set_updated_at before update on public.automation_usage
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- RPC: bump_automation_usage(user_uuid, month_text, field, delta)
-- Atomically increments a usage counter for the current month. SECURITY
-- DEFINER so the executor/service-role can update quotas safely.
-- ----------------------------------------------------------------------------
create or replace function public.bump_automation_usage(
  p_user_id uuid,
  p_month text,
  p_field text,            -- 'workflows_created' | 'executions_run'
  p_delta integer default 1
)
returns void
language sql
security definer set search_path = public
as $$
  insert into public.automation_usage (user_id, month, workflows_created, executions_run)
  values (p_user_id, p_month, 0, 0)
  on conflict (user_id, month) do update
    set workflows_created = case when p_field = 'workflows_created'
                                then automation_usage.workflows_created + p_delta
                                else automation_usage.workflows_created end,
        executions_run   = case when p_field = 'executions_run'
                                then automation_usage.executions_run + p_delta
                                else automation_usage.executions_run end;
$$;

-- ----------------------------------------------------------------------------
-- RPC: get_automation_usage(user_uuid, month_text)
-- Returns the current month's counters for a user (for quota checks).
-- ----------------------------------------------------------------------------
create or replace function public.get_automation_usage(
  p_user_id uuid,
  p_month text
)
returns table (
  workflows_created integer,
  executions_run integer
)
language sql
security definer set search_path = public
as $$
  select coalesce(workflows_created, 0)::integer as workflows_created,
         coalesce(executions_run, 0)::integer as executions_run
  from public.automation_usage
  where user_id = p_user_id and month = p_month
  union all
  select 0, 0
  where not exists (
    select 1 from public.automation_usage where user_id = p_user_id and month = p_month
  )
  limit 1;
$$;

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.automation_usage enable row level security;

-- Users can read their own usage counters.
drop policy if exists "automation_usage_own" on public.automation_usage;
create policy "automation_usage_own" on public.automation_usage
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================================
-- Notes
-- ============================================================================
-- The automation engine (lib/automation/engine.ts) checks usage via the
-- service-role admin client before running a workflow and bumps counters
-- after each run. Quotas are enforced in the API routes using the plan
-- limits from lib/permissions.
-- ============================================================================
