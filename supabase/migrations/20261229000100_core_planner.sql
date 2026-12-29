-- Milestone 1: core planner
-- Tables: settings, items. Every row belongs to one user and is protected by
-- row-level security (RLS), so the database itself refuses to show one user's
-- rows to anyone else, even if the app had a bug.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

-- Internal functions live in a schema the public API does not expose.
create schema if not exists private;

-- Keeps updated_at current on every UPDATE.
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- One user per installed copy
-- ---------------------------------------------------------------------------
-- Turning off sign-ups in the Supabase dashboard is the first lock. This is a
-- second one inside the database: once one user exists, creating another
-- fails, even if sign-ups were switched back on by mistake.

create or replace function private.enforce_single_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Serialize concurrent inserts so two sign-ups can't both slip through.
  perform pg_advisory_xact_lock(hashtext('life_planner_single_user'));
  if exists (select 1 from auth.users where id <> new.id) then
    raise exception 'This Life Planner already has its one user. Sign-ups are closed.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger enforce_single_user
  before insert on auth.users
  for each row execute function private.enforce_single_user();

-- ---------------------------------------------------------------------------
-- settings: one row per user. Nothing personal is hard-coded in the app.
-- ---------------------------------------------------------------------------

create table public.settings (
  user_id      uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  -- IANA time zone name, e.g. "America/New_York". Validated by the app.
  time_zone    text not null check (char_length(time_zone) between 1 and 64),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger settings_updated_at
  before update on public.settings
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- items: tasks, shifts, classes, deadlines and events in one table.
-- ---------------------------------------------------------------------------
-- Timestamps (start_at, end_at, due_at) are stored in UTC (timestamptz).
-- planned_date is the calendar day in the user's own time zone that the item
-- belongs to. For timed items the app derives it from start_at; for deadlines
-- from due_at; for tasks it is the day the user plans to do it.

create table public.items (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type              text not null default 'task'
                    check (type in ('task', 'shift', 'class', 'deadline', 'event')),
  title             text not null check (char_length(title) between 1 and 200),
  notes             text check (char_length(notes) <= 5000),
  start_at          timestamptz,
  end_at            timestamptz,
  due_at            timestamptz,
  planned_date      date,
  estimated_minutes integer check (estimated_minutes between 1 and 1440),
  status            text not null default 'planned'
                    check (status in ('planned', 'done', 'dropped')),
  completed_at      timestamptz,
  -- Split parts point at the original item (Milestone 2).
  parent_id         uuid references public.items (id) on delete cascade,
  -- Where the item came from: 'manual', 'claude', or a feed id (Milestones 4-5).
  source            text not null default 'manual' check (char_length(source) between 1 and 100),
  external_id       text check (char_length(external_id) <= 500),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  constraint items_end_after_start check (end_at is null or start_at is null or end_at > start_at),
  constraint items_timed_need_times check (type not in ('shift', 'class') or (start_at is not null and end_at is not null)),
  constraint items_deadline_needs_due check (type <> 'deadline' or due_at is not null),
  constraint items_not_own_parent check (parent_id is null or parent_id <> id),
  -- Syncing the same feed twice must never create duplicates.
  constraint items_source_external_unique unique (user_id, source, external_id)
);

create index items_user_planned_date on public.items (user_id, planned_date);
create index items_user_due on public.items (user_id, due_at) where due_at is not null;
create index items_parent on public.items (parent_id) where parent_id is not null;

create trigger items_updated_at
  before update on public.items
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
-- "(select auth.uid())" is the user id from the signed-in session's token.
-- Wrapping it in a select lets Postgres evaluate it once per query (faster).

alter table public.settings enable row level security;
alter table public.items enable row level security;

create policy "settings: owner can read"   on public.settings for select to authenticated using (user_id = (select auth.uid()));
create policy "settings: owner can insert" on public.settings for insert to authenticated with check (user_id = (select auth.uid()));
create policy "settings: owner can update" on public.settings for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "items: owner can read"   on public.items for select to authenticated using (user_id = (select auth.uid()));
create policy "items: owner can insert" on public.items for insert to authenticated with check (user_id = (select auth.uid()));
create policy "items: owner can update" on public.items for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "items: owner can delete" on public.items for delete to authenticated using (user_id = (select auth.uid()));

-- Signed-out visitors (the "anon" role) get no access at all, not even an
-- empty result from a policy. RLS would already block them; this is a second lock.
revoke all on table public.settings from anon;
revoke all on table public.items from anon;
