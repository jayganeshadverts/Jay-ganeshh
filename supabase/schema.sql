-- Jay Ganesh Advertising - Production Supabase Schema, OAuth Admin Allowlist & Strict RLS
-- Applied to project: gqdtljbzjvskxvqppmlh

create extension if not exists pgcrypto;
create schema if not exists private;

-- 1. Authorized Admin Users (OAuth / Supabase Auth allowlist)
create table if not exists public.admin_users (
  email text primary key,
  user_id uuid references auth.users(id) on delete set null,
  display_name text not null default '',
  role text not null default 'admin',
  last_login_at timestamptz,
  created_at timestamptz not null default now()
);

-- 2. Singleton site configuration (hero copy, heroShowcase 3 slots, about, promo banner, contact details)
create table if not exists public.site_settings (
  id text primary key default 'main',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 3. Trusted clients strip
create table if not exists public.clients (
  id text primary key,
  name text not null,
  sector text not null default '',
  logo_url text not null,
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Portfolio items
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

-- 5. Customer reviews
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

-- 6. Services & seasonal offerings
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

-- 7. Quote / Contact inquiries inbox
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

-- 8. Website insights events
create table if not exists public.analytics_events (
  id text primary key,
  event_type text not null,
  path text not null default '/',
  label text,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists clients_visible_sort_idx on public.clients (visible, sort_order);
create index if not exists portfolios_visible_sort_idx on public.portfolios (visible, sort_order);
create index if not exists services_visible_sort_idx on public.services (visible, sort_order);
create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);
create index if not exists analytics_events_created_at_idx on public.analytics_events (created_at desc);
create index if not exists admin_users_user_id_idx on public.admin_users (user_id);

-- Private Admin Check Helper
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.admin_users au
      where au.user_id = (select auth.uid())
         or lower(au.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
    );
$$;

grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;
revoke execute on function private.is_admin() from anon, public;

-- Least-privilege table grants
revoke all on all tables in schema public from public;
grant select on public.site_settings, public.clients, public.portfolios, public.reviews, public.services to anon, authenticated;
grant insert, update, delete on public.site_settings, public.clients, public.portfolios, public.reviews, public.services to authenticated;

grant insert on public.inquiries, public.analytics_events to anon, authenticated;
grant select, update, delete on public.inquiries to authenticated;
grant select, delete on public.analytics_events to authenticated;

grant select, insert, update, delete on public.admin_users to authenticated;

-- Enable RLS
alter table public.admin_users enable row level security;
alter table public.site_settings enable row level security;
alter table public.clients enable row level security;
alter table public.portfolios enable row level security;
alter table public.reviews enable row level security;
alter table public.services enable row level security;
alter table public.inquiries enable row level security;
alter table public.analytics_events enable row level security;

-- Public Content Policies
create policy "Public read site_settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Admin write site_settings" on public.site_settings for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update site_settings" on public.site_settings for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete site_settings" on public.site_settings for delete to authenticated using ((select private.is_admin()));

create policy "Public read clients" on public.clients for select to anon, authenticated using (true);
create policy "Admin insert clients" on public.clients for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update clients" on public.clients for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete clients" on public.clients for delete to authenticated using ((select private.is_admin()));

create policy "Public read portfolios" on public.portfolios for select to anon, authenticated using (true);
create policy "Admin insert portfolios" on public.portfolios for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update portfolios" on public.portfolios for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete portfolios" on public.portfolios for delete to authenticated using ((select private.is_admin()));

create policy "Public read reviews" on public.reviews for select to anon, authenticated using (true);
create policy "Admin insert reviews" on public.reviews for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update reviews" on public.reviews for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete reviews" on public.reviews for delete to authenticated using ((select private.is_admin()));

create policy "Public read services" on public.services for select to anon, authenticated using (true);
create policy "Admin insert services" on public.services for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update services" on public.services for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete services" on public.services for delete to authenticated using ((select private.is_admin()));

-- Inquiries & Analytics
create policy "Public submit inquiries" on public.inquiries for insert to anon, authenticated with check (char_length(trim(name)) >= 2 and char_length(trim(message)) >= 4);
create policy "Admin select inquiries" on public.inquiries for select to authenticated using ((select private.is_admin()));
create policy "Admin update inquiries" on public.inquiries for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete inquiries" on public.inquiries for delete to authenticated using ((select private.is_admin()));

create policy "Public insert analytics" on public.analytics_events for insert to anon, authenticated with check (event_type in ('page_view', 'whatsapp_click', 'phone_click', 'email_click', 'portfolio_view', 'quote_submit'));
create policy "Admin select analytics" on public.analytics_events for select to authenticated using ((select private.is_admin()));
create policy "Admin delete analytics" on public.analytics_events for delete to authenticated using ((select private.is_admin()));

-- Admin Allowlist
create policy "Admin select admin_users" on public.admin_users for select to authenticated using ((select private.is_admin()));
create policy "Admin insert admin_users" on public.admin_users for insert to authenticated with check ((select private.is_admin()));
create policy "Admin update admin_users" on public.admin_users for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin delete admin_users" on public.admin_users for delete to authenticated using ((select private.is_admin()));

-- Storage Bucket 'media'
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "Public read media" on storage.objects for select to anon, authenticated using (bucket_id = 'media');
create policy "Admin insert media" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select private.is_admin()));
create policy "Admin update media" on storage.objects for update to authenticated using (bucket_id = 'media' and (select private.is_admin())) with check (bucket_id = 'media' and (select private.is_admin()));
create policy "Admin delete media" on storage.objects for delete to authenticated using (bucket_id = 'media' and (select private.is_admin()));

-- Seed primary Jay Ganesh Admin account
insert into public.admin_users (email, display_name, role)
values ('jayganeshadvertising1717@gmail.com', 'Jay Ganesh Advertising', 'owner')
on conflict (email) do nothing;
