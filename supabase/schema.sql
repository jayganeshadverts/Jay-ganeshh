-- Jay Ganesh Advertising - Supabase Schema & Security Setup
-- Run this script once in your Supabase Dashboard -> SQL Editor.

create extension if not exists pgcrypto;

-- 1. Singleton site configuration (hero copy, about, promo banner, contact details)
create table if not exists public.site_settings (
  id text primary key default 'main',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Trusted clients strip
create table if not exists public.clients (
  id text primary key,
  name text not null,
  sector text not null default '',
  logo_url text not null,
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Portfolio items
create table if not exists public.portfolios (
  id text primary key,
  title text not null,
  category text not null,
  image_url text not null,
  gallery_urls jsonb not null default '[]'::jsonb,
  description text not null default '',
  dimensions text not null default '',
  material text not null default '',
  location_area text not null default '',
  placement text not null default 'both',
  frame_shape text not null default 'auto',
  is_featured boolean not null default false,
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Safe migrations if portfolios table already existed
alter table public.portfolios add column if not exists gallery_urls jsonb not null default '[]'::jsonb;
alter table public.portfolios add column if not exists dimensions text not null default '';
alter table public.portfolios add column if not exists material text not null default '';
alter table public.portfolios add column if not exists location_area text not null default '';
alter table public.portfolios add column if not exists placement text not null default 'both';
alter table public.portfolios add column if not exists frame_shape text not null default 'auto';

-- 4. Customer reviews (manually curated via Admin Dashboard)
create table if not exists public.reviews (
  id text primary key,
  author text not null,
  role_or_company text not null default '',
  rating integer not null default 5 check (rating between 1 and 5),
  comment text not null,
  source text not null default 'Google',
  date_label text not null default '',
  visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Services & seasonal offerings
create table if not exists public.services (
  id text primary key,
  title text not null,
  description text not null,
  icon_name text not null default 'Printer',
  items jsonb not null default '[]'::jsonb,
  is_featured boolean not null default true,
  seasonal_tag text,
  visible boolean not null default true,
  sort_order integer not null default 0
);

-- 6. Quote / Contact inquiries inbox
create table if not exists public.inquiries (
  id text primary key,
  name text not null,
  phone text not null default '',
  email text not null default '',
  service text not null default '',
  message text not null,
  status text not null default 'New',
  created_at timestamptz not null default now()
);

-- 7. Basic website insights events
create table if not exists public.analytics_events (
  id text primary key,
  event_type text not null,
  path text not null default '/',
  label text,
  created_at timestamptz not null default now()
);

-- 8. Admin passcode hash (default PIN: 1717 — change inside /admin -> Settings)
create table if not exists public.admin_security (
  id text primary key default 'main',
  pin_hash text not null,
  updated_at timestamptz not null default now()
);

insert into public.admin_security (id, pin_hash)
values ('main', crypt('1717', gen_salt('bf')))
on conflict (id) do nothing;

-- PIN verification RPC (never exposes pin_hash to browser)
create or replace function public.verify_admin_pin(pin_input text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_security
    where id = 'main'
      and pin_hash = crypt(pin_input, pin_hash)
  );
$$;

-- Change PIN RPC
create or replace function public.update_admin_pin(current_pin text, new_pin text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if length(trim(new_pin)) < 4 then
    return false;
  end if;
  if not public.verify_admin_pin(current_pin) then
    return false;
  end if;
  update public.admin_security
  set pin_hash = crypt(new_pin, gen_salt('bf')),
      updated_at = now()
  where id = 'main';
  return true;
end;
$$;

-- Row Level Security
alter table public.site_settings enable row level security;
alter table public.clients enable row level security;
alter table public.portfolios enable row level security;
alter table public.reviews enable row level security;
alter table public.services enable row level security;
alter table public.inquiries enable row level security;
alter table public.analytics_events enable row level security;
alter table public.admin_security enable row level security;

-- Public read access for site content
create policy "Public read site_settings" on public.site_settings for select using (true);
create policy "Public write site_settings" on public.site_settings for all using (true) with check (true);

create policy "Public read clients" on public.clients for select using (true);
create policy "Public write clients" on public.clients for all using (true) with check (true);

create policy "Public read portfolios" on public.portfolios for select using (true);
create policy "Public write portfolios" on public.portfolios for all using (true) with check (true);

create policy "Public read reviews" on public.reviews for select using (true);
create policy "Public write reviews" on public.reviews for all using (true) with check (true);

create policy "Public read services" on public.services for select using (true);
create policy "Public write services" on public.services for all using (true) with check (true);

create policy "Public insert and manage inquiries" on public.inquiries for all using (true) with check (true);
create policy "Public insert and read analytics" on public.analytics_events for all using (true) with check (true);

-- Never allow direct select on admin_security
create policy "Deny direct read admin_security" on public.admin_security for select using (false);

-- Storage bucket for portfolio & client logo uploads
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "Public read media" on storage.objects for select using (bucket_id = 'media');
create policy "Public upload media" on storage.objects for insert with check (bucket_id = 'media');
create policy "Public delete media" on storage.objects for delete using (bucket_id = 'media');
