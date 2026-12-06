-- Morning Groove · schema v2 (English only). Replaces docs/supabase-schema.sql (v1).
--
-- Access model
--   * Visitors (anon) can only READ live content. They cannot write anything.
--   * Form submissions, newsletter sign-ups and orders are written by the Next.js server with the
--     service role after validation and spam checks, so no table accepts inserts from the browser.
--   * Editors are users listed in public.admins. They can read and write everything through RLS.
--   * Content is live when status = 'published', or status = 'scheduled' and publish_at has passed,
--     so scheduled publishing needs no cron job on the database side.

-- ───────────────────────── Privileges: private by default ─────────────────────────
-- Tables created from now on are not exposed to anon/authenticated until granted explicitly.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;

-- ───────────────────────── Types ─────────────────────────
create domain public.slug as text
  constraint slug_format check (value ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(value) <= 80);
create domain public.email_address as text
  constraint email_format check (value ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(value) <= 254);
create domain public.http_url as text
  constraint http_url_format check (value ~* '^https?://[^\s]+$' and char_length(value) <= 2048);

create type public.pub_status as enum ('draft', 'scheduled', 'published');
create type public.track_kind as enum ('session', 'set', 'live', 'guest');
create type public.article_category as enum
  ('interview', 'artist_story', 'culture', 'photography', 'locations', 'report', 'opinion');
create type public.product_category as enum ('tshirts', 'hoodies', 'caps', 'totes', 'limited', 'acc');
create type public.message_purpose as enum ('general', 'booking', 'venue', 'brand', 'media');
create type public.inbox_status as enum ('new', 'handled');
create type public.booking_event_type as enum
  ('club_night', 'festival', 'private', 'corporate', 'venue_programming', 'brand_activation');
create type public.booking_status as enum ('new', 'replied', 'confirmed', 'declined');
create type public.order_status as enum ('requested', 'confirmed', 'paid', 'fulfilled', 'cancelled');

-- ───────────────────────── Helpers ─────────────────────────
create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create function public.is_live(status public.pub_status, publish_at timestamptz) returns boolean
language sql stable set search_path = '' as $$
  select status = 'published'
      or (status = 'scheduled' and publish_at is not null and publish_at <= now())
$$;

-- ───────────────────────── Editors ─────────────────────────
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;

-- ───────────────────────── Media (files live in the "media" storage bucket) ─────────────────────────
create table public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique check (char_length(path) between 1 and 512),
  alt text not null default '' check (char_length(alt) <= 300),
  width int check (width > 0),
  height int check (height > 0),
  created_at timestamptz not null default now()
);

-- ───────────────────────── Content ─────────────────────────
create table public.artists (
  id uuid primary key default gen_random_uuid(),
  slug public.slug not null unique,
  name text not null check (char_length(name) between 1 and 120),
  origin text not null default '' check (char_length(origin) <= 120),
  genres text[] not null default '{}' check (cardinality(genres) <= 12),
  bio_short text not null default '' check (char_length(bio_short) <= 300),
  bio text not null default '' check (char_length(bio) <= 10000),
  portrait_id uuid references public.media (id) on delete set null,
  soundcloud_url public.http_url,
  youtube_url public.http_url,
  instagram_url public.http_url,
  position int not null default 0,
  status public.pub_status not null default 'draft',
  publish_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint artists_scheduled_needs_date check (status <> 'scheduled' or publish_at is not null)
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug public.slug not null unique,
  title text not null check (char_length(title) between 1 and 200),
  starts_at timestamptz, -- null = date to be announced ("TBA")
  ends_at timestamptz,
  venue text not null default '' check (char_length(venue) <= 200),
  venue_url public.http_url,
  description text not null default '' check (char_length(description) <= 20000),
  poster_id uuid references public.media (id) on delete set null,
  ticket_url public.http_url,
  video_url public.http_url,
  status public.pub_status not null default 'draft',
  publish_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_end_after_start check (ends_at is null or (starts_at is not null and ends_at >= starts_at)),
  constraint events_scheduled_needs_date check (status <> 'scheduled' or publish_at is not null)
);

create table public.event_artists (
  event_id uuid not null references public.events (id) on delete cascade,
  artist_id uuid not null references public.artists (id) on delete cascade,
  position int not null default 0,
  primary key (event_id, artist_id)
);

create table public.event_media (
  event_id uuid not null references public.events (id) on delete cascade,
  media_id uuid not null references public.media (id) on delete cascade,
  position int not null default 0,
  primary key (event_id, media_id)
);

create table public.tracks (
  id uuid primary key default gen_random_uuid(),
  slug public.slug not null unique,
  title text not null check (char_length(title) between 1 and 200),
  kind public.track_kind not null default 'session',
  artist_id uuid references public.artists (id) on delete set null,
  artist_name text not null default '' check (char_length(artist_name) <= 120), -- credit shown; for guests without a profile
  event_id uuid references public.events (id) on delete set null,
  genre text not null default '' check (char_length(genre) <= 80),
  duration_seconds int check (duration_seconds between 1 and 86399),
  cover_id uuid references public.media (id) on delete set null,
  youtube_url public.http_url,
  soundcloud_url public.http_url,
  description text not null default '' check (char_length(description) <= 10000),
  recorded_on date,
  status public.pub_status not null default 'draft',
  publish_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tracks_scheduled_needs_date check (status <> 'scheduled' or publish_at is not null),
  constraint tracks_live_needs_link check (status = 'draft' or youtube_url is not null or soundcloud_url is not null)
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug public.slug not null unique,
  category public.article_category not null,
  title text not null check (char_length(title) between 1 and 200),
  subtitle text not null default '' check (char_length(subtitle) <= 300),
  body text not null default '' check (char_length(body) <= 100000),
  author text not null default 'Morning Groove' check (char_length(author) between 1 and 120),
  published_on date not null default current_date, -- date shown on the article
  hero_id uuid references public.media (id) on delete set null,
  artist_id uuid references public.artists (id) on delete set null,
  status public.pub_status not null default 'draft',
  publish_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint articles_scheduled_needs_date check (status <> 'scheduled' or publish_at is not null)
);

create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  url public.http_url,
  logo_id uuid references public.media (id) on delete set null,
  visible boolean not null default true,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Editable site text and links, one row per key (social, contact, ...).
-- EVERYTHING IN THIS TABLE IS PUBLIC. Never store secrets or internal notes here.
create table public.site_settings (
  key text primary key check (key ~ '^[a-z][a-z_]{0,39}$'),
  value jsonb not null default '{}' check (jsonb_typeof(value) = 'object'),
  updated_at timestamptz not null default now()
);

-- ───────────────────────── Merch ─────────────────────────
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug public.slug not null unique,
  title text not null check (char_length(title) between 1 and 160),
  body text not null default '' check (char_length(body) <= 10000),
  category public.product_category not null,
  price_gel numeric(10, 2) not null check (price_gel >= 0),
  position int not null default 0,
  status public.pub_status not null default 'draft',
  publish_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_scheduled_needs_date check (status <> 'scheduled' or publish_at is not null)
);

-- One row per size/colour combination. '' means the product has no size (or no colour) option.
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  size text not null default '' check (char_length(size) <= 20),
  color text not null default '' check (char_length(color) <= 40),
  sku text unique check (char_length(sku) between 1 and 64),
  stock int not null default 0 check (stock >= 0),
  in_stock boolean generated always as (stock > 0) stored, -- what visitors see instead of the count
  position int not null default 0,
  unique (product_id, size, color)
);

create table public.product_images (
  product_id uuid not null references public.products (id) on delete cascade,
  media_id uuid not null references public.media (id) on delete cascade,
  position int not null default 0,
  primary key (product_id, media_id)
);

-- Kept for later: own ticket sales. Release 1 links out via events.ticket_url.
create table public.ticket_types (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  price_gel numeric(10, 2) check (price_gel >= 0),
  capacity int check (capacity > 0),
  external_url public.http_url
);

-- ───────────────────────── Inbox (written by the server only) ─────────────────────────
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  purpose public.message_purpose not null default 'general',
  name text not null check (char_length(name) between 1 and 120),
  email public.email_address not null,
  message text not null check (char_length(message) between 1 and 4000),
  status public.inbox_status not null default 'new',
  created_at timestamptz not null default now()
);

create table public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email public.email_address not null unique check (email = lower(email)),
  confirm_token uuid not null unique default gen_random_uuid(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  company text not null check (char_length(company) between 1 and 160),
  email public.email_address not null,
  phone text not null default '' check (char_length(phone) <= 40),
  event_date date not null,
  location text not null check (char_length(location) between 1 and 200),
  event_type public.booking_event_type not null,
  artist_id uuid references public.artists (id) on delete set null,
  artist_name text not null default '' check (char_length(artist_name) <= 120), -- as requested, kept if the profile is removed
  musical_direction text not null check (char_length(musical_direction) between 1 and 500),
  budget text not null default '' check (char_length(budget) <= 120),
  info text not null default '' check (char_length(info) <= 4000),
  status public.booking_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 1001) unique, -- shown to customers as MG-1001
  status public.order_status not null default 'requested',
  name text not null check (char_length(name) between 1 and 120),
  email public.email_address not null,
  phone text not null check (char_length(phone) between 1 and 40),
  address text not null check (char_length(address) between 1 and 300),
  city text not null check (char_length(city) between 1 and 120),
  country text not null check (char_length(country) between 1 and 120),
  note text not null default '' check (char_length(note) <= 2000),
  subtotal_gel numeric(10, 2) not null check (subtotal_gel >= 0),
  shipping_gel numeric(10, 2) not null default 0 check (shipping_gel >= 0),
  total_gel numeric(10, 2) generated always as (subtotal_gel + shipping_gel) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Line items keep a snapshot of title, options and price at the time of the order.
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.product_variants (id) on delete set null,
  product_title text not null check (char_length(product_title) between 1 and 160),
  size text not null default '',
  color text not null default '',
  unit_price_gel numeric(10, 2) not null check (unit_price_gel >= 0),
  qty int not null check (qty between 1 and 10),
  line_total_gel numeric(10, 2) generated always as (unit_price_gel * qty) stored
);

-- ───────────────────────── Views ─────────────────────────
-- Events with upcoming/past derived from the date. Undated (TBA) events count as upcoming.
create view public.event_listing with (security_invoker = true) as
select
  e.*,
  case
    when coalesce(e.ends_at, e.starts_at + interval '12 hours') < now() then 'past'
    else 'upcoming'
  end as phase
from public.events e;

-- ───────────────────────── Indexes (foreign keys and listing order) ─────────────────────────
create index on public.artists (portrait_id);
create index on public.events (poster_id);
create index on public.events (starts_at desc nulls first);
create index on public.event_artists (artist_id);
create index on public.event_media (media_id);
create index on public.tracks (artist_id);
create index on public.tracks (event_id);
create index on public.tracks (cover_id);
create index on public.articles (hero_id);
create index on public.articles (artist_id);
create index on public.articles (published_on desc);
create index on public.partners (logo_id);
create index on public.product_images (media_id);
create index on public.ticket_types (event_id);
create index on public.bookings (artist_id);
create index on public.bookings (created_at desc);
create index on public.messages (created_at desc);
create index on public.orders (created_at desc);
create index on public.order_items (order_id);
create index on public.order_items (product_id);
create index on public.order_items (variant_id);

-- ───────────────────────── updated_at triggers ─────────────────────────
do $$
declare t text;
begin
  foreach t in array array['artists', 'events', 'tracks', 'articles', 'partners', 'site_settings',
                           'products', 'bookings', 'orders']
  loop
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ───────────────────────── Row level security ─────────────────────────
do $$
declare t text;
begin
  foreach t in array array['admins', 'media', 'artists', 'events', 'event_artists', 'event_media', 'tracks',
                           'articles', 'partners', 'site_settings', 'products', 'product_variants',
                           'product_images', 'ticket_types', 'messages', 'subscribers', 'bookings',
                           'orders', 'order_items']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Live content: everyone reads what is live; editors also see drafts.
do $$
declare t text;
begin
  foreach t in array array['artists', 'events', 'tracks', 'articles', 'products']
  loop
    execute format(
      'create policy "read live content" on public.%I for select to anon, authenticated
         using (public.is_live(status, publish_at) or (select public.is_admin()))', t);
  end loop;
end $$;

create policy "read visible partners" on public.partners for select to anon, authenticated
  using (visible or (select public.is_admin()));
-- Images are listed only when used by something visitors can see (each table's own policy applies
-- inside exists()), so posters and covers of unreleased content are not discoverable early.
create policy "read media used by visible content" on public.media for select to anon, authenticated
  using (
    exists (select 1 from public.events x where x.poster_id = media.id)
    or exists (select 1 from public.event_media x where x.media_id = media.id)
    or exists (select 1 from public.artists x where x.portrait_id = media.id)
    or exists (select 1 from public.tracks x where x.cover_id = media.id)
    or exists (select 1 from public.articles x where x.hero_id = media.id)
    or exists (select 1 from public.partners x where x.logo_id = media.id)
    or exists (select 1 from public.product_images x where x.media_id = media.id)
  );
create policy "read settings" on public.site_settings for select to anon, authenticated using (true);

-- Child rows are visible when their parent is (the parent's own policy applies inside exists()).
create policy "read lineup of visible events" on public.event_artists for select to anon, authenticated
  using (exists (select 1 from public.events e where e.id = event_id));
create policy "read gallery of visible events" on public.event_media for select to anon, authenticated
  using (exists (select 1 from public.events e where e.id = event_id));
create policy "read tickets of visible events" on public.ticket_types for select to anon, authenticated
  using (exists (select 1 from public.events e where e.id = event_id));
create policy "read variants of visible products" on public.product_variants for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));
create policy "read images of visible products" on public.product_images for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));

-- Editors: full access to content and inbox.
do $$
declare t text;
begin
  foreach t in array array['media', 'artists', 'events', 'event_artists', 'event_media', 'tracks', 'articles',
                           'partners', 'site_settings', 'products', 'product_variants', 'product_images',
                           'ticket_types', 'messages', 'subscribers', 'bookings', 'orders', 'order_items']
  loop
    execute format(
      'create policy "editors manage" on public.%I for all to authenticated
         using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;
end $$;

-- Signed-in users can see whether they are an editor. Editors are added with SQL, not through the API.
create policy "see own editor row" on public.admins for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- ───────────────────────── Grants ─────────────────────────
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

grant select on public.media, public.artists, public.events, public.event_listing, public.event_artists,
  public.event_media, public.tracks, public.articles, public.partners, public.site_settings, public.products,
  public.product_images, public.ticket_types
  to anon, authenticated;

-- Visitors see whether a size/colour is in stock, not the count or internal SKU.
-- (Query explicit columns as anon; select('*') on product_variants is refused.)
grant select (id, product_id, size, color, in_stock, position) on public.product_variants to anon;
grant select on public.product_variants to authenticated;

-- Writes are limited to editors by the policies above.
grant insert, update, delete on public.media, public.artists, public.events, public.event_artists,
  public.event_media, public.tracks, public.articles, public.partners, public.site_settings, public.products,
  public.product_variants, public.product_images, public.ticket_types
  to authenticated;
-- Inbox: editors change status only. Orders and their lines cannot be deleted or re-priced;
-- cancel an order with status = 'cancelled'.
grant select on public.messages, public.subscribers, public.bookings, public.orders, public.order_items
  to authenticated;
grant update (status) on public.messages, public.bookings, public.orders to authenticated;
grant update (unsubscribed_at) on public.subscribers to authenticated;
grant delete on public.messages, public.subscribers, public.bookings to authenticated; -- spam, erasure requests
grant select on public.admins to authenticated;

revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- ───────────────────────── Storage ─────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public bucket: files are readable by URL without a policy. Only editors upload, change or delete.
create policy "editors manage media files" on storage.objects for all to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));

-- ───────────────────────── Default settings (needed in every environment) ─────────────────────────
-- Empty until editors fill them in; the site shows "link to be added" for empty links.
insert into public.site_settings (key, value) values
  ('social', '{"instagram": "", "youtube": "", "soundcloud": ""}'),
  ('contact', '{"email": ""}')
on conflict (key) do nothing;
