-- Run this in Supabase SQL Editor if the table does not exist yet.
create table if not exists public.contact_rate_limit (
  ip text primary key,
  window_start timestamptz not null default now(),
  request_count integer not null default 0
);

alter table public.contact_rate_limit enable row level security;
