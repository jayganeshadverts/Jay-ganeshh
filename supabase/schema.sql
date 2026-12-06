-- Jay Ganesh Advertising - Production Supabase Schema, PIN-Gate Security & Strict RLS
-- Applied to project: gqdtljbzjvskxvqppmlh

create extension if not exists pgcrypto;
create schema if not exists private;

-- 1. Private table storing bcrypt-hashed Admin PIN (default: 1717)
create table if not exists private.admin_security (
  id text primary key default 'main',
  pin_hash text not null,
  updated_at timestamptz not null default now()
);

insert into private.admin_security (id, pin_hash)
values ('main', extensions.crypt('1717', extensions.gen_salt('bf')))
on conflict (id) do nothing;

-- 2. Public gate table (returns 1 row only when x-admin-pin header matches)
create table if not exists public.admin_gate (
  id text primary key default 'main'
);

insert into public.admin_gate (id) values ('main') on conflict (id) do nothing;

-- 3. Singleton site configuration
create table if not exists public.site_settings (
  id text primary key default 'main',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 4. Trusted clients strip
create table if not exists public.clients (
  id text primary key,
  name text not null,
  sector text not null default '',
  logo_url text not null,
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Portfolio items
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

-- 6. Customer reviews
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

-- 7. Services & seasonal offerings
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

-- 8. Quote / Contact inquiries inbox
create table if not exists public.inquiries (
  id text primary key,
  name text not null,
  phone text not null default '',
  email text not null default '',
  service text not null default '',
  message text not null,
  status text not null default 'New' check (status in ('New', 'Quoted', 'In Progress', 'Done')),
  created_at timestamptz not null default now(),
  constraint inquiries_lengths_check check (
    char_length(trim(name)) between 2 and 80
    and char_length(trim(phone)) between 10 and 22
    and char_length(trim(email)) <= 120
    and char_length(trim(service)) <= 80
    and char_length(trim(message)) between 10 and 1500
  )
);

-- 9. Website insights events
create table if not exists public.analytics_events (
  id text primary key,
  event_type text not null,
  path text not null default '/',
  label text,
  created_at timestamptz not null default now()
);

-- Performance Indexes
create index if not exists clients_visible_sort_idx on public.clients (visible, sort_order);
create index if not exists portfolios_visible_sort_idx on public.portfolios (visible, sort_order);
create index if not exists services_visible_sort_idx on public.services (visible, sort_order);
create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);
create index if not exists analytics_events_created_at_idx on public.analytics_events (created_at desc);

-- Private PIN verification & update helpers (never exposed via PostgREST)
create or replace function private.has_valid_pin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.admin_security s
    where s.id = 'main'
      and s.pin_hash = extensions.crypt(
        coalesce((nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-admin-pin'), ''),
        s.pin_hash
      )
  );
$$;

create or replace function private.set_admin_pin(new_pin text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  clean_pin text := trim(coalesce(new_pin, ''));
begin
  if length(clean_pin) < 4 or length(clean_pin) > 20 or clean_pin ~ '\s' then
    return false;
  end if;
  update private.admin_security
  set pin_hash = extensions.crypt(clean_pin, extensions.gen_salt('bf')),
      updated_at = now()
  where id = 'main';
  return found;
end;
$$;

grant usage on schema private to anon, authenticated;
grant execute on function private.has_valid_pin() to anon, authenticated;
revoke all on function private.set_admin_pin(text) from public, anon, authenticated;
grant execute on function private.set_admin_pin(text) to service_role;
revoke all on table private.admin_security from public, anon, authenticated;

-- Table grants & RLS
grant select on public.admin_gate to anon, authenticated;
grant select, insert, update, delete on public.site_settings, public.clients, public.portfolios, public.reviews, public.services to anon, authenticated;
grant select, insert, update, delete on public.inquiries to anon, authenticated;
grant select, insert, delete on public.analytics_events to anon, authenticated;

alter table public.admin_gate enable row level security;
alter table public.site_settings enable row level security;
alter table public.clients enable row level security;
alter table public.portfolios enable row level security;
alter table public.reviews enable row level security;
alter table public.services enable row level security;
alter table public.inquiries enable row level security;
alter table public.analytics_events enable row level security;

create policy "Admin gate check" on public.admin_gate for select to anon, authenticated using ((select private.has_valid_pin()));

create policy "Public read site_settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Admin write site_settings" on public.site_settings for insert to anon, authenticated with check ((select private.has_valid_pin()));
create policy "Admin update site_settings" on public.site_settings for update to anon, authenticated using ((select private.has_valid_pin())) with check ((select private.has_valid_pin()));
create policy "Admin delete site_settings" on public.site_settings for delete to anon, authenticated using ((select private.has_valid_pin()));

create policy "Public read clients" on public.clients for select to anon, authenticated using (true);
create policy "Admin insert clients" on public.clients for insert to anon, authenticated with check ((select private.has_valid_pin()));
create policy "Admin update clients" on public.clients for update to anon, authenticated using ((select private.has_valid_pin())) with check ((select private.has_valid_pin()));
create policy "Admin delete clients" on public.clients for delete to anon, authenticated using ((select private.has_valid_pin()));

create policy "Public read portfolios" on public.portfolios for select to anon, authenticated using (true);
create policy "Admin insert portfolios" on public.portfolios for insert to anon, authenticated with check ((select private.has_valid_pin()));
create policy "Admin update portfolios" on public.portfolios for update to anon, authenticated using ((select private.has_valid_pin())) with check ((select private.has_valid_pin()));
create policy "Admin delete portfolios" on public.portfolios for delete to anon, authenticated using ((select private.has_valid_pin()));

create policy "Public read reviews" on public.reviews for select to anon, authenticated using (true);
create policy "Admin insert reviews" on public.reviews for insert to anon, authenticated with check ((select private.has_valid_pin()));
create policy "Admin update reviews" on public.reviews for update to anon, authenticated using ((select private.has_valid_pin())) with check ((select private.has_valid_pin()));
create policy "Admin delete reviews" on public.reviews for delete to anon, authenticated using ((select private.has_valid_pin()));

create policy "Public read services" on public.services for select to anon, authenticated using (true);
create policy "Admin insert services" on public.services for insert to anon, authenticated with check ((select private.has_valid_pin()));
create policy "Admin update services" on public.services for update to anon, authenticated using ((select private.has_valid_pin())) with check ((select private.has_valid_pin()));
create policy "Admin delete services" on public.services for delete to anon, authenticated using ((select private.has_valid_pin()));

create policy "Public submit inquiries" on public.inquiries for insert to anon, authenticated with check (
  status = 'New'
  and char_length(trim(name)) between 2 and 80
  and trim(name) !~ '[0-9<>]'
  and char_length(regexp_replace(phone, '\D', '', 'g')) between 10 and 12
  and (
    regexp_replace(phone, '\D', '', 'g') ~ '^(91|0)?[6-9][0-9]{9}$'
    or regexp_replace(phone, '\D', '', 'g') ~ '^0[1-9][0-9]{8,9}$'
  )
  and (
    trim(email) = ''
    or (char_length(trim(email)) <= 120 and trim(email) ~* '^[^\s@]+@[^\s@]+\.[a-z]{2,12}$')
  )
  and char_length(trim(service)) <= 80
  and char_length(trim(message)) between 10 and 1500
  and message !~* '<\s*(script|iframe|object|embed|svg)'
);
create policy "Admin select inquiries" on public.inquiries for select to anon, authenticated using ((select private.has_valid_pin()));
create policy "Admin update inquiries" on public.inquiries for update to anon, authenticated using ((select private.has_valid_pin())) with check ((select private.has_valid_pin()));
create policy "Admin delete inquiries" on public.inquiries for delete to anon, authenticated using ((select private.has_valid_pin()));

create policy "Public insert analytics" on public.analytics_events for insert to anon, authenticated with check (event_type in ('page_view', 'whatsapp_click', 'phone_click', 'email_click', 'portfolio_view', 'quote_submit'));
create policy "Admin select analytics" on public.analytics_events for select to anon, authenticated using ((select private.has_valid_pin()));
create policy "Admin delete analytics" on public.analytics_events for delete to anon, authenticated using ((select private.has_valid_pin()));

-- Storage Bucket 'media' (uploads/deletes routed through admin-ops Edge Function)
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "Public read media" on storage.objects for select to anon, authenticated using (bucket_id = 'media');
