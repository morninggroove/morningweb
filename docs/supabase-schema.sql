-- SUPERSEDED by supabase/migrations/20261206120000_schema_v2.sql. Kept for reference only; do not run.
-- Morning Groove · Supabase schema v1 (Postgres)
-- Run in the Supabase SQL editor. Public reads published content only; only admins write.

create table admins (user_id uuid primary key references auth.users(id) on delete cascade);
create function is_admin() returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from admins where user_id = auth.uid()) $$;

create type pub_status as enum ('draft','scheduled','published');
create type event_phase as enum ('upcoming','past');
create type track_kind  as enum ('session','set','live','guest','video','audio');
create type article_cat as enum ('interview','artist_story','culture','photography','locations','report','opinion');

create table media (
  id uuid primary key default gen_random_uuid(),
  path text not null, alt_en text, alt_ka text,
  created_at timestamptz default now()
);

create table artists (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  name text not null, origin text, genres text[] default '{}',
  bio_short_en text, bio_short_ka text, bio_en text, bio_ka text,
  portrait_id uuid references media(id),
  soundcloud_url text, youtube_url text, instagram_url text,
  status pub_status default 'draft', publish_at timestamptz,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  title_en text not null, title_ka text,
  starts_at timestamptz, location text, location_url text,
  description_en text, description_ka text,
  poster_id uuid references media(id), ticket_url text, video_url text,
  phase event_phase default 'upcoming',
  status pub_status default 'draft', publish_at timestamptz,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create table event_artists (
  event_id uuid references events(id) on delete cascade,
  artist_id uuid references artists(id) on delete cascade,
  position int default 0, primary key (event_id, artist_id)
);
create table event_media (
  event_id uuid references events(id) on delete cascade,
  media_id uuid references media(id) on delete cascade,
  position int default 0, primary key (event_id, media_id)
);

create table tracks (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  title_en text not null, title_ka text, kind track_kind default 'session',
  artist_id uuid references artists(id), event_id uuid references events(id),
  genre text, duration text, cover_id uuid references media(id),
  youtube_url text, soundcloud_url text, description_en text, description_ka text,
  recorded_on date, status pub_status default 'draft', publish_at timestamptz,
  created_at timestamptz default now()
);

create table articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  category article_cat not null,
  title_en text not null, title_ka text, subtitle_en text, subtitle_ka text,
  body_en text, body_ka text, author text, published_on date,
  hero_id uuid references media(id), artist_id uuid references artists(id),
  status pub_status default 'draft', publish_at timestamptz,
  created_at timestamptz default now()
);

create table partners (
  id uuid primary key default gen_random_uuid(),
  name text not null, url text, logo_id uuid references media(id),
  visible boolean default true, position int default 0
);

create table site_settings (            -- homepage copy, nav, socials, contact (one row per key)
  key text primary key, value_en jsonb, value_ka jsonb
);

create table messages (                 -- contact form
  id uuid primary key default gen_random_uuid(),
  purpose text not null check (purpose in ('general','booking','venue','brand','media')),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message text not null check (char_length(message) between 1 and 4000),
  lang text, created_at timestamptz default now()
);
create table subscribers (
  email text primary key check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  lang text, created_at timestamptz default now()
);

-- Future ticket sales: keep orders separate, no payments implemented yet.
create table ticket_types (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references events(id) on delete cascade,
  name text not null, price_gel numeric(10,2), capacity int, external_url text
);

-- Row level security
do $$ declare t text; begin
  foreach t in array array['admins','media','artists','events','event_artists','event_media','tracks','articles','partners','site_settings','messages','subscribers','ticket_types']
  loop execute format('alter table %I enable row level security', t); end loop;
end $$;

-- Public read of live content
create policy pub_artists  on artists  for select using (status = 'published' or is_admin());
create policy pub_events   on events   for select using (status = 'published' or is_admin());
create policy pub_tracks   on tracks   for select using (status = 'published' or is_admin());
create policy pub_articles on articles for select using (status = 'published' or is_admin());
create policy pub_partners on partners for select using (visible or is_admin());
create policy pub_media    on media    for select using (true);
create policy pub_settings on site_settings for select using (true);
create policy pub_ea on event_artists for select using (true);
create policy pub_em on event_media   for select using (true);
create policy pub_tt on ticket_types  for select using (true);

-- Admin full control
do $$ declare t text; begin
  foreach t in array array['media','artists','events','event_artists','event_media','tracks','articles','partners','site_settings','ticket_types']
  loop execute format('create policy admin_all_%1$s on %1$I for all using (is_admin()) with check (is_admin())', t); end loop;
end $$;

-- Forms: anyone may insert, only admins may read
create policy form_insert_msg on messages    for insert with check (true);
create policy form_insert_sub on subscribers for insert with check (true);
create policy admin_read_msg  on messages    for select using (is_admin());
create policy admin_read_sub  on subscribers for select using (is_admin());
create policy admin_read_admins on admins    for select using (is_admin());

-- Scheduled publishing: run every 5 minutes with pg_cron
-- select cron.schedule('publish-scheduled', '*/5 * * * *', $$
--   update events   set status='published' where status='scheduled' and publish_at <= now();
--   update artists  set status='published' where status='scheduled' and publish_at <= now();
--   update tracks   set status='published' where status='scheduled' and publish_at <= now();
--   update articles set status='published' where status='scheduled' and publish_at <= now(); $$);

-- Storage: create a public bucket named "media" (dashboard), then:
-- create policy media_read  on storage.objects for select using (bucket_id = 'media');
-- create policy media_write on storage.objects for all using (bucket_id = 'media' and is_admin()) with check (bucket_id = 'media' and is_admin());

-- After your first sign-up, make yourself admin:
-- insert into admins (user_id) select id from auth.users where email = 'YOUR_EMAIL';
