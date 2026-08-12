-- ============================================================================
-- Nexus SaaS — Database schema
-- Run with: supabase db push
--   or paste into Supabase SQL Editor.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Extensions
-- ----------------------------------------------------------------------------
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
do $$ begin
  create type plan_id as enum ('free', 'pro', 'business', 'enterprise');
exception when duplicate_object then null; end $$;

do $$ begin
  create type billing_cycle as enum ('monthly', 'annual');
exception when duplicate_object then null; end $$;

do $$ begin
  create type subscription_status as enum ('active', 'trialing', 'past_due', 'canceled', 'incomplete');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_status as enum ('succeeded', 'pending', 'failed', 'refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type invoice_status as enum ('paid', 'open', 'void', 'uncollectible');
exception when duplicate_object then null; end $$;

do $$ begin
  create type user_role as enum ('owner', 'admin', 'member', 'viewer', 'billing');
exception when duplicate_object then null; end $$;

do $$ begin
  create type audit_action as enum ('login','logout','create','update','delete','invite','role_change','plan_change','export');
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- Profiles (mirrors auth.users — one row per user)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  email               text not null unique,
  full_name           text,
  avatar_url          text,
  bio                 text,
  location            text,
  company             text,
  website             text,
  role                user_role not null default 'member',
  preferences         jsonb default '{}'::jsonb,
  email_verified      boolean not null default false,
  two_factor_enabled  boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- Auto-create a profile when a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, email_verified)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url',
    coalesce((new.email_confirmed_at is not null), false)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Organizations
-- ----------------------------------------------------------------------------
create table if not exists public.organizations (
  id                  uuid primary key default uuid_generate_v4(),
  name                text not null,
  slug                text not null unique,
  owner_id            uuid not null references public.profiles(id) on delete cascade,
  plan                plan_id not null default 'free',
  stripe_customer_id  text unique,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Teams
-- ----------------------------------------------------------------------------
create table if not exists public.teams (
  id                  uuid primary key default uuid_generate_v4(),
  organization_id     uuid not null references public.organizations(id) on delete cascade,
  name                text not null,
  slug                text not null,
  description         text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  unique (organization_id, slug)
);

-- ----------------------------------------------------------------------------
-- Team members (join table)
-- ----------------------------------------------------------------------------
create table if not exists public.team_members (
  id                  uuid primary key default uuid_generate_v4(),
  team_id             uuid not null references public.teams(id) on delete cascade,
  user_id             uuid not null references public.profiles(id) on delete cascade,
  role                user_role not null default 'member',
  status              text not null default 'active',
  joined_at           timestamptz not null default now(),
  unique (team_id, user_id)
);

-- ----------------------------------------------------------------------------
-- Projects
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id                  uuid primary key default uuid_generate_v4(),
  team_id             uuid not null references public.teams(id) on delete cascade,
  name                text not null,
  description         text,
  status              text not null default 'active',
  progress            int not null default 0 check (progress >= 0 and progress <= 100),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Subscriptions
-- ----------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id                          uuid primary key default uuid_generate_v4(),
  user_id                     uuid not null references public.profiles(id) on delete cascade,
  organization_id             uuid references public.organizations(id) on delete set null,
  stripe_subscription_id      text unique,
  stripe_customer_id          text,
  plan                        plan_id not null default 'free',
  status                      subscription_status not null default 'active',
  billing_cycle               billing_cycle not null default 'monthly',
  amount                      integer not null default 0,
  currency                    text not null default 'EUR',
  current_period_start        timestamptz not null,
  current_period_end          timestamptz not null,
  canceled_at                 timestamptz,
  trial_ends_at               timestamptz,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Payments
-- ----------------------------------------------------------------------------
create table if not exists public.payments (
  id                          uuid primary key default uuid_generate_v4(),
  subscription_id             uuid not null references public.subscriptions(id) on delete cascade,
  stripe_payment_intent_id    text unique,
  amount                      integer not null,
  currency                    text not null default 'EUR',
  status                      payment_status not null default 'pending',
  method                      text,
  created_at                  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Invoices
-- ----------------------------------------------------------------------------
create table if not exists public.invoices (
  id                  uuid primary key default uuid_generate_v4(),
  subscription_id     uuid not null references public.subscriptions(id) on delete cascade,
  stripe_invoice_id    text unique,
  number               text not null unique,
  amount               integer not null,
  currency             text not null default 'EUR',
  status               invoice_status not null default 'open',
  due_date             timestamptz not null,
  paid_at              timestamptz,
  download_url         text,
  created_at           timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Notifications
-- ----------------------------------------------------------------------------
create table if not exists public.notifications (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  title       text not null,
  message     text not null,
  type        text not null default 'info',
  read        boolean not null default false,
  action_url  text,
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- User settings (key/value)
-- ----------------------------------------------------------------------------
create table if not exists public.settings (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  key         text not null,
  value       text not null,
  updated_at  timestamptz not null default now(),
  unique (user_id, key)
);

-- ----------------------------------------------------------------------------
-- Audit logs
-- ----------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references public.profiles(id) on delete set null,
  action      audit_action not null,
  resource    text not null,
  resource_id text,
  ip_address  text,
  metadata    jsonb,
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Indexes
-- ----------------------------------------------------------------------------
create index if not exists idx_profiles_email on public.profiles(email);
create index if not exists idx_organizations_owner on public.organizations(owner_id);
create index if not exists idx_organizations_slug on public.organizations(slug);
create index if not exists idx_teams_org on public.teams(organization_id);
create index if not exists idx_team_members_user on public.team_members(user_id);
create index if not exists idx_team_members_team on public.team_members(team_id);
create index if not exists idx_projects_team on public.projects(team_id);
create index if not exists idx_subscriptions_user on public.subscriptions(user_id);
create index if not exists idx_subscriptions_stripe_sub on public.subscriptions(stripe_subscription_id);
create index if not exists idx_subscriptions_stripe_cust on public.subscriptions(stripe_customer_id);
create index if not exists idx_payments_subscription on public.payments(subscription_id);
create index if not exists idx_invoices_subscription on public.invoices(subscription_id);
create index if not exists idx_notifications_user on public.notifications(user_id);
create index if not exists idx_notifications_unread on public.notifications(user_id, read);
create index if not exists idx_settings_user on public.settings(user_id);
create index if not exists idx_audit_logs_user on public.audit_logs(user_id);
create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);

-- ----------------------------------------------------------------------------
-- updated_at triggers
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

do $$
declare t text;
begin
  foreach t in array array['profiles','organizations','teams','projects','subscriptions','settings'] loop
    execute format('drop trigger if exists set_updated_at on public.%I;', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at();', t);
  end loop;
end $$;

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.profiles        enable row level security;
alter table public.organizations   enable row level security;
alter table public.teams           enable row level security;
alter table public.team_members    enable row level security;
alter table public.projects        enable row level security;
alter table public.subscriptions  enable row level security;
alter table public.payments        enable row level security;
alter table public.invoices        enable row level security;
alter table public.notifications  enable row level security;
alter table public.settings        enable row level security;
alter table public.audit_logs      enable row level security;

-- Profiles: users can see and edit only their own profile.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

-- Organizations: visible to owner.
drop policy if exists "orgs_select_own" on public.organizations;
create policy "orgs_select_own" on public.organizations
  for select using (auth.uid() = owner_id);

drop policy if exists "orgs_modify_own" on public.organizations;
create policy "orgs_modify_own" on public.organizations
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Teams: visible to members of the owning organization.
drop policy if exists "teams_select_member" on public.teams;
create policy "teams_select_member" on public.teams
  for select using (
    exists (
      select 1 from public.organizations o
      where o.id = teams.organization_id and o.owner_id = auth.uid()
    )
    or exists (
      select 1 from public.team_members tm
      where tm.team_id = teams.id and tm.user_id = auth.uid()
    )
  );

drop policy if exists "teams_modify_owner" on public.teams;
create policy "teams_modify_owner" on public.teams
  for all using (
    exists (
      select 1 from public.organizations o
      where o.id = teams.organization_id and o.owner_id = auth.uid()
    )
  );

-- Team members: a user can read their own membership rows + team owners can read all.
drop policy if exists "tm_select_own_or_owner" on public.team_members;
create policy "tm_select_own_or_owner" on public.team_members
  for select using (
    auth.uid() = user_id
    or exists (
      select 1 from public.teams t
      join public.organizations o on o.id = t.organization_id
      where t.id = team_members.team_id and o.owner_id = auth.uid()
    )
  );

drop policy if exists "tm_insert_owner" on public.team_members;
create policy "tm_insert_owner" on public.team_members
  for insert with check (
    exists (
      select 1 from public.teams t
      join public.organizations o on o.id = t.organization_id
      where t.id = team_members.team_id and o.owner_id = auth.uid()
    )
  );

drop policy if exists "tm_update_owner" on public.team_members;
create policy "tm_update_owner" on public.team_members
  for update using (
    exists (
      select 1 from public.teams t
      join public.organizations o on o.id = t.organization_id
      where t.id = team_members.team_id and o.owner_id = auth.uid()
    )
  );

drop policy if exists "tm_delete_owner" on public.team_members;
create policy "tm_delete_owner" on public.team_members
  for delete using (
    exists (
      select 1 from public.teams t
      join public.organizations o on o.id = t.organization_id
      where t.id = team_members.team_id and o.owner_id = auth.uid()
    )
  );

-- Projects: visible/editable to members of the owning team.
drop policy if exists "projects_member_access" on public.projects;
create policy "projects_member_access" on public.projects
  for select using (
    exists (
      select 1 from public.team_members tm
      where tm.team_id = projects.team_id and tm.user_id = auth.uid()
    )
  );

drop policy if exists "projects_modify_member" on public.projects;
create policy "projects_modify_member" on public.projects
  for all using (
    exists (
      select 1 from public.team_members tm
      where tm.team_id = projects.team_id
        and tm.user_id = auth.uid()
        and tm.role in ('owner', 'admin', 'member')
    )
  );

-- Subscriptions: a user can see/manage only their own subscription.
drop policy if exists "subs_own" on public.subscriptions;
create policy "subs_own" on public.subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Payments: visible to the subscription owner.
drop policy if exists "payments_own" on public.payments;
create policy "payments_own" on public.payments
  for select using (
    exists (
      select 1 from public.subscriptions s
      where s.id = payments.subscription_id and s.user_id = auth.uid()
    )
  );

-- Invoices: visible to the subscription owner.
drop policy if exists "invoices_own" on public.invoices;
create policy "invoices_own" on public.invoices
  for select using (
    exists (
      select 1 from public.subscriptions s
      where s.id = invoices.subscription_id and s.user_id = auth.uid()
    )
  );

-- Notifications: a user sees only their own.
drop policy if exists "notif_own" on public.notifications;
create policy "notif_own" on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Settings: a user sees only their own.
drop policy if exists "settings_own" on public.settings;
create policy "settings_own" on public.settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Audit logs: insert-only for users (no update/delete), own rows selectable.
drop policy if exists "audit_select_own" on public.audit_logs;
create policy "audit_select_own" on public.audit_logs
  for select using (auth.uid() = user_id);

drop policy if exists "audit_insert_own" on public.audit_logs;
create policy "audit_insert_own" on public.audit_logs
  for insert with check (auth.uid() = user_id or user_id is null);

-- ============================================================================
-- Notes
-- ============================================================================
-- Stripe webhook writes (from the service-role admin client) bypass RLS,
-- which is why all Stripe-sync code uses createAdminClient().
-- ============================================================================
