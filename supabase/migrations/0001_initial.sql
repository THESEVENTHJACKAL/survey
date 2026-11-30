-- AppVision · initial schema
-- Mirrors AppVision_Technical_PRD.md sections 4, 8 and 9.
-- Apply with: supabase db push  (or paste into the Supabase SQL editor)

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('participant', 'admin');
create type public.account_status as enum ('active', 'suspended', 'deactivated');
create type public.idea_status as enum ('draft', 'pending_review', 'approved', 'rejected', 'archived');
create type public.report_reason as enum ('spam', 'duplicate', 'abusive', 'misleading', 'other');
create type public.report_status as enum ('open', 'in_review', 'resolved', 'dismissed');
create type public.results_visibility as enum ('live', 'after_close');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  full_name text not null,
  display_name text,
  country text not null,
  phone_number text,
  identification_type text,
  identification_number text,
  identification_consent_at timestamptz,
  role public.user_role not null default 'participant',
  account_status public.account_status not null default 'active',
  email_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.profiles.identification_number is
  'Sensitive and optional. Never public, never exported by default; encrypt at rest.';

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid not null references public.categories (id),
  app_name text not null check (char_length(app_name) between 2 and 80),
  short_summary text not null check (char_length(short_summary) between 10 and 160),
  problem_statement text not null,
  target_audience text not null,
  current_alternatives text,
  key_features text[] not null default '{}' check (cardinality(key_features) between 1 and 5),
  differentiation text not null,
  example_app text,
  platform_preferences text[] not null default '{}',
  experience_preferences text,
  accessibility_notes text,
  status public.idea_status not null default 'draft',
  moderation_note text,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  approved_at timestamptz
);

create index ideas_status_created_idx on public.ideas (status, created_at desc);
create index ideas_category_idx on public.ideas (category_id);

create table public.polls (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  results_visibility public.results_visibility not null default 'after_close',
  allow_vote_change boolean not null default false,
  force_closed_at timestamptz,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint polls_window_valid check (ends_at > starts_at)
);

create table public.poll_ideas (
  poll_id uuid not null references public.polls (id) on delete cascade,
  idea_id uuid not null references public.ideas (id),
  primary key (poll_id, idea_id)
);

create table public.votes (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null,
  idea_id uuid not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint votes_one_per_poll_per_user unique (poll_id, user_id),
  constraint vote_idea_must_be_eligible
    foreign key (poll_id, idea_id) references public.poll_ideas (poll_id, idea_id)
);

create index votes_poll_idea_idx on public.votes (poll_id, idea_id);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.ideas (id) on delete cascade,
  reporter_user_id uuid not null references auth.users (id) on delete cascade,
  reason public.report_reason not null,
  details text,
  status public.report_status not null default 'open',
  reviewed_by uuid references auth.users (id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index reports_one_open_per_user
  on public.reports (idea_id, reporter_user_id)
  where status in ('open', 'in_review');
create index reports_status_created_idx on public.reports (status, created_at);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null references auth.users (id),
  action text not null,
  target_type text not null,
  target_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index audit_logs_admin_created_idx on public.audit_logs (admin_user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.user_id = auth.uid() and p.role = 'admin'
  );
$$;

create or replace function public.poll_status(
  p_start timestamptz,
  p_end timestamptz,
  p_force_closed timestamptz
)
returns text
language sql stable
as $$
  select case
    when p_force_closed is not null then 'closed'
    when now() < p_start then 'upcoming'
    when now() >= p_end then 'closed'
    else 'active'
  end;
$$;

-- Aggregate-only result set: no voter identity leaves the database.
create or replace function public.poll_results(p_poll_id uuid)
returns table (
  idea_id uuid,
  app_name text,
  vote_count bigint,
  percentage numeric,
  rank bigint
)
language sql stable security definer set search_path = public
as $$
  with counts as (
    select v.idea_id, count(*)::bigint as vote_count
    from public.votes v
    where v.poll_id = p_poll_id
    group by v.idea_id
  ),
  total as (
    select coalesce(sum(vote_count), 0) as n from counts
  )
  select i.id,
         i.app_name,
         coalesce(c.vote_count, 0)::bigint,
         case
           when t.n = 0 then 0
           else round(coalesce(c.vote_count, 0)::numeric * 100 / t.n, 1)
         end,
         rank() over (order by coalesce(c.vote_count, 0) desc)
  from public.poll_ideas pi
  join public.ideas i on i.id = pi.idea_id
  left join counts c on c.idea_id = i.id
  cross join total t
  where pi.poll_id = p_poll_id
    and (
      public.is_admin()
      or exists (
        select 1 from public.polls p
        where p.id = p_poll_id
          and (
            p.results_visibility = 'live'
            or public.poll_status(p.starts_at, p.ends_at, p.force_closed_at) = 'closed'
          )
      )
    );
$$;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger ideas_touch before update on public.ideas
  for each row execute function public.touch_updated_at();
create trigger polls_touch before update on public.polls
  for each row execute function public.touch_updated_at();

-- Server-side vote integrity, independent of the client.
create or replace function public.enforce_vote_rules()
returns trigger language plpgsql
as $$
declare
  v_poll public.polls;
  v_duplicate boolean;
begin
  select * into v_poll from public.polls where id = new.poll_id;
  if not found then
    raise exception 'POLL_NOT_FOUND' using errcode = '23503';
  end if;

  if public.poll_status(v_poll.starts_at, v_poll.ends_at, v_poll.force_closed_at) <> 'active' then
    raise exception 'POLL_CLOSED' using errcode = '23514';
  end if;

  select exists (
    select 1 from public.votes v
    where v.poll_id = new.poll_id
      and v.user_id = new.user_id
      and v.id <> new.id
  ) into v_duplicate;

  if v_duplicate and not v_poll.allow_vote_change then
    raise exception 'DUPLICATE_VOTE' using errcode = '23505';
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger votes_enforce_rules before insert or update on public.votes
  for each row execute function public.enforce_vote_rules();

-- Keep basic profile fields and verification state in sync with Auth.
create or replace function public.handle_user_change()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (user_id, full_name, country, phone_number, email_verified)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'country', 'Not specified'),
    nullif(new.raw_user_meta_data ->> 'phone_number', ''),
    new.email_confirmed_at is not null
  )
  on conflict (user_id) do update set
    email_verified = excluded.email_verified,
    updated_at = now();
  return new;
end;
$$;

create trigger on_auth_user_change after insert or update of email_confirmed_at on auth.users
  for each row execute function public.handle_user_change();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.ideas enable row level security;
alter table public.polls enable row level security;
alter table public.poll_ideas enable row level security;
alter table public.votes enable row level security;
alter table public.reports enable row level security;
alter table public.audit_logs enable row level security;

create policy profiles_select_own_or_admin on public.profiles
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (user_id = auth.uid());
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy categories_read on public.categories for select using (true);
create policy categories_admin_write on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy ideas_select_public_or_own on public.ideas
  for select
  using (status = 'approved' or user_id = auth.uid() or public.is_admin());
create policy ideas_insert_own on public.ideas
  for insert to authenticated
  with check (user_id = auth.uid() and status in ('draft', 'pending_review'));
create policy ideas_update_own_editable on public.ideas
  for update to authenticated
  using (user_id = auth.uid() and status in ('draft', 'pending_review', 'rejected', 'approved'))
  with check (user_id = auth.uid());
create policy ideas_admin_write on public.ideas
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy polls_read on public.polls for select using (true);
create policy polls_admin_write on public.polls
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy poll_ideas_read on public.poll_ideas for select using (true);
create policy poll_ideas_admin_write on public.poll_ideas
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy votes_select_own_or_admin on public.votes
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy votes_insert_own_verified on public.votes
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.user_id = auth.uid()
        and p.email_verified
        and p.account_status = 'active'
    )
  );
create policy votes_update_own on public.votes
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy reports_insert_own on public.reports
  for insert to authenticated with check (reporter_user_id = auth.uid());
create policy reports_select_own_or_admin on public.reports
  for select to authenticated using (reporter_user_id = auth.uid() or public.is_admin());
create policy reports_admin_update on public.reports
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy audit_admin_select on public.audit_logs
  for select to authenticated using (public.is_admin());
create policy audit_admin_insert on public.audit_logs
  for insert to authenticated with check (public.is_admin());

-- Column-level protection for sensitive profile fields.
revoke update on public.profiles from authenticated;
grant update (
  full_name, display_name, country, phone_number,
  identification_type, identification_number, identification_consent_at, updated_at
) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.polls, public.poll_ideas, public.ideas to anon, authenticated;
grant select, insert on public.profiles to authenticated;
grant select, insert, update on public.votes to authenticated;
grant select, insert on public.reports to authenticated;
grant select, insert on public.audit_logs to authenticated;
grant execute on function public.poll_status(timestamptz, timestamptz, timestamptz) to anon, authenticated;
grant execute on function public.poll_results(uuid) to anon, authenticated;
