-- Run this in Supabase SQL Editor if the table does not exist yet.
create table if not exists public.cms_login_throttle (
  ip text primary key,
  fail_count integer not null default 0,
  blocked_until timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.cms_login_throttle enable row level security;
