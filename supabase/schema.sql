-- ============================================================
-- Staycation: Channel Analytics Dashboard
-- Supabase PostgreSQL Schema + RLS Policies
-- ============================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ── Profiles ──────────────────────────────────────────────
create table if not exists profiles (
  id          uuid primary key references auth.users on delete cascade default gen_random_uuid(),
  full_name   text not null default '',
  avatar_url  text,
  timezone    text not null default 'Asia/Ho_Chi_Minh',
  created_at  timestamptz not null default now()
);

-- ── Channels ──────────────────────────────────────────────
create table if not exists channels (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references profiles(id) on delete cascade,
  platform        text not null check (platform in ('instagram','facebook','tiktok','booking','airbnb')),
  account_name    text not null default '',
  account_id      text not null default '',
  access_token    text,                           -- encrypted via Supabase Vault
  refresh_token   text,                           -- encrypted via Supabase Vault
  token_expires_at timestamptz,
  is_active       boolean not null default true,
  connected_at    timestamptz not null default now(),

  unique (user_id, platform)
);

-- ── Metrics ───────────────────────────────────────────────
create table if not exists metrics (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  channel_id  uuid not null references channels(id) on delete cascade,
  date        date not null,
  impressions integer not null default 0,
  reach       integer not null default 0,
  engagement  integer not null default 0,
  bookings    integer not null default 0,
  revenue     numeric(12,2) not null default 0,
  created_at  timestamptz not null default now(),

  unique (channel_id, date)
);

-- ── Refresh Jobs ───────────────────────────────────────────
create table if not exists refresh_jobs (
  id              uuid primary key default gen_random_uuid(),
  channel_id      uuid not null references channels(id) on delete cascade,
  last_synced_at  timestamptz,
  status          text not null default 'pending' check (status in ('success','failed','pending')),
  error_message   text,
  next_retry_at    timestamptz
);

-- ── Manual Entries ─────────────────────────────────────────
create table if not exists manual_entries (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  date       date not null,
  revenue    numeric(12,2) not null default 0,
  bookings   integer not null default 0,
  notes      text
);

-- ── Bookings ───────────────────────────────────────────────
create table if not exists bookings (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references profiles(id) on delete cascade,
  channel_id       uuid references channels(id) on delete set null,
  source           text not null default 'manual' check (source in ('airbnb','booking','manual')),
  external_id      text,
  guest_name       text not null,
  guest_email      text,
  guest_phone      text,
  guest_count      integer not null default 1,
  check_in         date not null,
  check_out        date not null,
  check_in_type    text check (check_in_type in ('self','meet')),
  special_requests text,
  revenue          numeric(12,2) not null default 0,
  status           text not null default 'upcoming' check (status in ('upcoming','active','completed','cancelled')),
  created_at       timestamptz not null default now(),
  synced_at        timestamptz
);

-- ── Boards ─────────────────────────────────────────────────
create table if not exists boards (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null unique references profiles(id) on delete cascade,
  name        text not null default 'My Board',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── Board Columns ─────────────────────────────────────────
create table if not exists board_columns (
  id          uuid primary key default gen_random_uuid(),
  board_id    uuid not null references boards(id) on delete cascade,
  name        text not null,
  emoji       text,
  color       text not null default '#6366F1',
  position    integer not null default 0,
  created_at  timestamptz not null default now()
);

-- ── Tasks ─────────────────────────────────────────────────
create table if not exists tasks (
  id          uuid primary key default gen_random_uuid(),
  column_id   uuid not null references board_columns(id) on delete cascade,
  title       text not null,
  description text,
  category    text check (category in ('content','operations','review')),
  priority   text check (priority in ('low','medium','high')),
  due_date    date,
  position    integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================
-- Row Level Security Policies
-- ============================================================

alter table profiles        enable row level security;
alter table channels        enable row level security;
alter table metrics         enable row level security;
alter table refresh_jobs    enable row level security;
alter table manual_entries enable row level security;
alter table bookings        enable row level security;
alter table boards          enable row level security;
alter table board_columns   enable row level security;
alter table tasks           enable row level security;

-- Profiles: user owns their own profile
create policy "profiles_select" on profiles for select using (auth.uid() = id);
create policy "profiles_update" on profiles for update using (auth.uid() = id);
create policy "profiles_insert" on profiles for insert with check (auth.uid() = id);
create policy "profiles_delete" on profiles for delete using (auth.uid() = id);

-- Channels: user owns their channels
create policy "channels_all" on channels for all using (auth.uid() = user_id);

-- Metrics: user owns their metrics
create policy "metrics_all" on metrics for all using (auth.uid() = user_id);

-- Refresh jobs: user owns their refresh jobs (via channels)
create policy "refresh_jobs_all" on refresh_jobs for all
  using (channel_id in (select id from channels where user_id = auth.uid()));

-- Manual entries: user owns their entries
create policy "manual_entries_all" on manual_entries for all using (auth.uid() = user_id);

-- Bookings: user owns their bookings
create policy "bookings_all" on bookings for all using (auth.uid() = user_id);

-- Boards: user owns their board
create policy "boards_all" on boards for all using (auth.uid() = user_id);

-- Board columns: user owns columns via boards
create policy "board_columns_all" on board_columns for all
  using (board_id in (select id from boards where user_id = auth.uid()));

-- Tasks: user owns tasks via columns → boards
create policy "tasks_all" on tasks for all
  using (
    column_id in (
      select c.id from board_columns c
      join boards b on c.board_id = b.id
      where b.user_id = auth.uid()
    )
  );

-- ============================================================
-- Enable Realtime on live tables
-- ============================================================
alter publication supabase_realtime add table metrics;
alter publication supabase_realtime add table bookings;
alter publication supabase_realtime add table tasks;

-- ============================================================
-- Trigger: auto-update updated_at
-- ============================================================
create or replace function updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

create trigger boards_updated_at
  before update on boards
  for each row execute function updated_at();

create trigger tasks_updated_at
  before update on tasks
  for each row execute function updated_at();
