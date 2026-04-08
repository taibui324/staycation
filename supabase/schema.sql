-- ============================================================
-- STAYS APP - Supabase Schema
-- Run this in Supabase SQL Editor to create all tables, RLS, triggers
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES (extends auth.users)
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  timezone text default 'Asia/Ho_Chi_Minh',
  created_at timestamptz default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- CHANNELS
-- ============================================================
create table if not exists public.channels (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  platform text not null check (platform in ('instagram', 'facebook', 'tiktok', 'booking', 'airbnb')),
  account_name text,
  account_id text,
  access_token text,
  refresh_token text,
  token_expires_at timestamptz,
  is_active boolean default true,
  connected_at timestamptz default now(),
  created_at timestamptz default now(),
  unique(user_id, platform)
);

-- ============================================================
-- METRICS (aggregated metrics per channel per day)
-- ============================================================
create table if not exists public.metrics (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  channel_id uuid not null references public.channels(id) on delete cascade,
  date date not null,
  impressions integer default 0,
  reach integer default 0,
  engagement integer default 0,
  bookings integer default 0,
  revenue numeric(12,2) default 0,
  created_at timestamptz default now(),
  unique(channel_id, date)
);

-- ============================================================
-- REFRESH_JOBS
-- ============================================================
create table if not exists public.refresh_jobs (
  id uuid primary key default uuid_generate_v4(),
  channel_id uuid not null references public.channels(id) on delete cascade,
  last_synced_at timestamptz,
  status text default 'pending' check (status in ('success', 'failed', 'pending')),
  error_message text,
  next_retry_at timestamptz,
  created_at timestamptz default now()
);

-- ============================================================
-- PROPERTIES
-- ============================================================
create table if not exists public.properties (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  platform_refs jsonb default '{}',
  address text,
  created_at timestamptz default now()
);

-- ============================================================
-- BOOKINGS
-- ============================================================
create table if not exists public.bookings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  channel_id uuid references public.channels(id) on delete set null,
  property_id uuid references public.properties(id) on delete set null,
  source text not null check (source in ('airbnb', 'booking', 'direct', 'manual')),
  external_id text,
  guest_name text,
  guest_email text,
  guest_phone text,
  guest_count integer default 1,
  check_in date,
  check_out date,
  check_in_type text check (check_in_type in ('self', 'meet', null)),
  special_requests text,
  notes text,
  revenue numeric(12,2) default 0,
  status text default 'upcoming' check (status in ('upcoming', 'active', 'completed', 'cancelled')),
  created_at timestamptz default now(),
  synced_at timestamptz default now()
);

-- ============================================================
-- MANUAL_ENTRIES (Airbnb/manual revenue entries)
-- ============================================================
create table if not exists public.manual_entries (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  revenue numeric(12,2) default 0,
  bookings integer default 0,
  notes text,
  created_at timestamptz default now()
);

-- ============================================================
-- BOARDS
-- ============================================================
create table if not exists public.boards (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text default 'My Board',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- COLUMNS
-- ============================================================
create table if not exists public.columns (
  id uuid primary key default uuid_generate_v4(),
  board_id uuid not null references public.boards(id) on delete cascade,
  name text not null,
  emoji text,
  color text default '#ba0036',
  position integer default 0,
  created_at timestamptz default now()
);

-- ============================================================
-- TASKS
-- ============================================================
create table if not exists public.tasks (
  id uuid primary key default uuid_generate_v4(),
  column_id uuid not null references public.columns(id) on delete cascade,
  title text not null,
  description text,
  category text check (category in ('content', 'operations', 'review', null)),
  priority text check (priority in ('low', 'medium', 'high', null)),
  due_date date,
  position integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

alter table public.profiles enable row level security;
alter table public.channels enable row level security;
alter table public.metrics enable row level security;
alter table public.refresh_jobs enable row level security;
alter table public.properties enable row level security;
alter table public.bookings enable row level security;
alter table public.manual_entries enable row level security;
alter table public.boards enable row level security;
alter table public.columns enable row level security;
alter table public.tasks enable row level security;

-- Profiles
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Channels
create policy "Users manage own channels" on public.channels using (user_id = auth.uid());
create policy "Users can insert own channels" on public.channels for insert with check (user_id = auth.uid());
create policy "Users can delete own channels" on public.channels for delete using (user_id = auth.uid());

-- Metrics
create policy "Users manage own metrics" on public.metrics using (user_id = auth.uid());
create policy "Service can insert metrics" on public.metrics for insert with check (user_id = auth.uid());

-- Refresh Jobs
create policy "Users manage own refresh_jobs" on public.refresh_jobs
  using (channel_id in (select id from channels where channels.user_id = auth.uid()));

-- Properties
create policy "Users manage own properties" on public.properties using (user_id = auth.uid());

-- Bookings
create policy "Users manage own bookings" on public.bookings using (user_id = auth.uid());

-- Manual entries
create policy "Users manage own manual_entries" on public.manual_entries using (user_id = auth.uid());

-- Boards
create policy "Users manage own boards" on public.boards using (user_id = auth.uid());
create policy "Users can insert own boards" on public.boards for insert with check (user_id = auth.uid());

-- Columns
create policy "Users manage own columns" on public.columns
  using (board_id in (select id from boards where boards.user_id = auth.uid()));
create policy "Users can insert own columns" on public.columns
  for insert with check (board_id in (select id from boards where boards.user_id = auth.uid()));

-- Tasks
create policy "Users manage own tasks" on public.tasks
  using (column_id in (select columns.id from columns join boards on columns.board_id = boards.id where boards.user_id = auth.uid()));
create policy "Users can insert own tasks" on public.tasks
  for insert with check (column_id in (select columns.id from columns join boards on columns.board_id = boards.id where boards.user_id = auth.uid()));

-- ============================================================
-- REALTIME
-- ============================================================
-- Enable realtime on key tables (run separately in SQL Editor if needed):
-- alter publication supabase_realtime add table public.metrics;
-- alter publication supabase_realtime add table public.bookings;
-- alter publication supabase_realtime add table public.tasks;
-- alter publication supabase_realtime add table public.columns;

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
create or replace function public.update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists boards_updated_at on public.boards;
create trigger boards_updated_at before update on public.boards
  for each row execute procedure public.update_updated_at();

drop trigger if exists tasks_updated_at on public.tasks;
create trigger tasks_updated_at before update on public.tasks
  for each row execute procedure public.update_updated_at();

-- ============================================================
-- INDEXES
-- ============================================================
create index if not exists idx_metrics_user_date on public.metrics(user_id, date desc);
create index if not exists idx_metrics_channel_date on public.metrics(channel_id, date desc);
create index if not exists idx_bookings_user_check_in on public.bookings(user_id, check_in desc);
create index if not exists idx_tasks_column_position on public.tasks(column_id, position asc);
create index if not exists idx_columns_board_position on public.columns(board_id, position asc);

-- ============================================================
-- SEED: Create default board for existing profiles (optional)
-- Uncomment after initial setup:
-- insert into public.boards (user_id, name)
-- select id, 'My Board' from public.profiles
-- on conflict do nothing;
