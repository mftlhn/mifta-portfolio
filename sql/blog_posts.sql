-- Run this in Supabase SQL Editor before deploying the blog.
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  title_en text,
  excerpt text not null default '',
  excerpt_en text,
  content text not null default '',
  content_en text,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.blog_posts enable row level security;

create index if not exists blog_posts_published_idx
  on public.blog_posts (published, published_at desc);
