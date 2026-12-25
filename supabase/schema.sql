-- ============================================================================
-- BLOOM — Supabase PostgreSQL Schema with Strict Row Level Security (RLS)
-- Run this SQL inside your Supabase Dashboard → SQL Editor.
-- ============================================================================

-- 1. Primary Cloud Sync Table (real-time cross-device snapshot per user)
create table if not exists public.bloom_user_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.bloom_user_state enable row level security;

drop policy if exists "Users can read their own Bloom state" on public.bloom_user_state;
create policy "Users can read their own Bloom state"
  on public.bloom_user_state
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own Bloom state" on public.bloom_user_state;
create policy "Users can insert their own Bloom state"
  on public.bloom_user_state
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own Bloom state" on public.bloom_user_state;
create policy "Users can update their own Bloom state"
  on public.bloom_user_state
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own Bloom state" on public.bloom_user_state;
create policy "Users can delete their own Bloom state"
  on public.bloom_user_state
  for delete
  using (auth.uid() = user_id);

-- 2. Optional Normalized Profile Table (for future analytics & integrations)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Friend',
  water_goal integer not null default 8,
  sleep_goal numeric(3,1) not null default 8.0,
  reading_goal integer not null default 24,
  step_goal integer not null default 10000,
  theme_warmth text not null default 'linen',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users manage own profile" on public.profiles;
create policy "Users manage own profile"
  on public.profiles
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 3. Auto-create profile row on new signup
create or replace function public.handle_new_bloom_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', 'Friend'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_bloom_user();

-- 4. Enable Supabase Realtime for instant laptop <-> Android sync
do $$ begin
  alter publication supabase_realtime add table public.bloom_user_state;
exception when duplicate_object then null;
end $$;
