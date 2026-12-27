-- DailyCheck schema for a new database. Run in the Supabase SQL editor. Safe to re-run.
-- It does not change tables that already exist.
-- Mirrored by src/types/database.ts. Change both together.

begin;

-- Tables ---------------------------------------------------------------------
-- Unique constraints lead with user_id, so they also serve as the lookup index.

create table if not exists public.day_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  log_date date not null,
  day_type text not null check (day_type in ('gym', 'cardio', 'rest')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

-- One row per user. A missing row means the defaults below.
create table if not exists public.app_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  build_minutes_gym integer not null default 30 check (build_minutes_gym between 1 and 1440),
  build_minutes_cardio integer not null default 30 check (build_minutes_cardio between 1 and 1440),
  build_minutes_rest integer not null default 90 check (build_minutes_rest between 1 and 1440),
  -- Sunday first, like JavaScript's getDay().
  week_plan text[] not null
    default array['rest', 'gym', 'cardio', 'rest', 'gym', 'cardio', 'rest']
    check (cardinality(week_plan) = 7 and week_plan <@ array['gym', 'cardio', 'rest']),
  display_name text not null default '' check (char_length(display_name) <= 40),
  city text not null default 'London' check (char_length(city) between 1 and 60),
  weight_kg numeric(4, 1) not null default 70 check (weight_kg between 30 and 250),
  wake_time time not null default '07:00',
  work_start time not null default '09:00',
  work_end time not null default '17:00',
  evening_start time not null default '19:00',
  assistant_tone text not null default 'direct'
    check (assistant_tone in ('direct', 'supportive', 'minimal')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint app_settings_schedule_check
    check (wake_time <= work_start and work_start < work_end and work_end < evening_start)
);

create table if not exists public.hygiene_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  time_of_day text not null default 'anytime' check (time_of_day in ('morning', 'evening', 'anytime')),
  frequency text not null default 'daily' check (frequency in ('daily', 'weekly')),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

-- A row means "done". Unchecking deletes it.
create table if not exists public.hygiene_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id uuid not null references public.hygiene_items (id) on delete cascade,
  check_date date not null,
  created_at timestamptz not null default now(),
  unique (item_id, check_date)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  status text not null default 'active' check (status in ('active', 'paused', 'done')),
  next_action text,
  repo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.build_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  session_date date not null,
  minutes integer not null check (minutes between 1 and 1440),
  outcome text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The target for a day is the latest row for its day type with effective_from <= that day,
-- so changing a target never changes how past days are scored.
create table if not exists public.nutrition_targets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day_type text not null check (day_type in ('gym', 'cardio', 'rest')),
  effective_from date not null,
  protein_g integer not null check (protein_g >= 0),
  carbs_g integer not null check (carbs_g >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, day_type, effective_from)
);

create table if not exists public.meal_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  protein_g integer not null check (protein_g >= 0),
  carbs_g integer not null check (carbs_g >= 0),
  prep_minutes integer not null check (prep_minutes >= 0),
  ingredients text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

-- Name and macros are copied from the template, so editing a template never rewrites history.
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  template_id uuid references public.meal_templates (id) on delete set null,
  name text not null,
  eaten_on date not null,
  protein_g integer not null check (protein_g >= 0),
  carbs_g integer not null check (carbs_g >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wardrobe_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  category text not null check (category in ('top', 'bottom', 'outerwear', 'shoes')),
  color_name text not null,
  color_hex text not null check (color_hex ~ '^#[0-9a-fA-F]{6}$'),
  weather text not null default 'all' check (weather in ('warm', 'mild', 'cold', 'all')),
  occasion text not null default 'casual' check (occasion in ('casual', 'smart', 'sport', 'date')),
  clean boolean not null default true,
  photo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.outfit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  worn_on date not null,
  top_id uuid references public.wardrobe_items (id) on delete set null,
  bottom_id uuid references public.wardrobe_items (id) on delete set null,
  outerwear_id uuid references public.wardrobe_items (id) on delete set null,
  shoes_id uuid references public.wardrobe_items (id) on delete set null,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, worn_on)
);

-- Indexes --------------------------------------------------------------------

create index if not exists hygiene_checks_user_date_idx on public.hygiene_checks (user_id, check_date);
create index if not exists build_sessions_user_date_idx on public.build_sessions (user_id, session_date);
create index if not exists build_sessions_project_idx on public.build_sessions (project_id);
create index if not exists meals_user_date_idx on public.meals (user_id, eaten_on);
create index if not exists meals_template_idx on public.meals (template_id);

-- updated_at -----------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Security and triggers, applied identically to every table --------------------

do $$
declare
  t text;
begin
  foreach t in array array[
    'day_logs', 'app_settings', 'hygiene_items', 'hygiene_checks', 'projects', 'build_sessions',
    'nutrition_targets', 'meal_templates', 'meals', 'wardrobe_items', 'outfit_logs'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);

    -- "for all" covers select, insert, update and delete.
    execute format('drop policy if exists owner_only on public.%I', t);
    execute format(
      'create policy owner_only on public.%I for all to authenticated
         using ((select auth.uid()) = user_id)
         with check ((select auth.uid()) = user_id)', t);

    -- Signed-out requests get nothing, even before RLS is evaluated.
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);

    if t <> 'hygiene_checks' then
      execute format('drop trigger if exists set_updated_at on public.%I', t);
      execute format(
        'create trigger set_updated_at before update on public.%I
           for each row execute function public.set_updated_at()', t);
    end if;
  end loop;
end;
$$;

commit;
