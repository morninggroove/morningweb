-- Demo content for local development, taken from the prototype's DEMO data (legacy/index.html).
-- Loaded by `supabase db reset` on your machine only. Staging and production start empty
-- and get real content through /admin.

insert into public.artists (slug, name, origin, genres, bio_short, bio, position, status) values
  ('artist-one', 'Artist One', 'Georgia', '{House,Garage}', 'Demo biography.', 'Demo biography.', 1, 'published'),
  ('artist-two', 'Artist Two', 'Demo', '{Progressive}', '', '', 2, 'published'),
  ('artist-three', 'Artist Three', 'Demo', '{Techno}', '', '', 3, 'published');

-- Explicit created_at keeps list order stable (rows inserted together share one timestamp).
insert into public.events (slug, title, starts_at, venue, description, status, created_at) values
  ('morning-groove-sessions', 'Morning Groove Sessions', null, 'Demo venue, Tbilisi', 'Demo description.', 'published', '2026-01-01'),
  ('floor-x-morning-groove', 'FLOOR x Morning Groove', null, 'Demo venue', '', 'published', '2026-01-02'),
  ('island-session', 'Island Session', '2026-08-15 20:00+04', 'Demo location', '', 'published', '2026-01-03');

insert into public.event_artists (event_id, artist_id, position)
select e.id, a.id, x.position
from (values
  ('morning-groove-sessions', 'artist-one', 1),
  ('morning-groove-sessions', 'artist-two', 2),
  ('floor-x-morning-groove', 'artist-three', 1),
  ('island-session', 'artist-one', 1)
) as x (event_slug, artist_slug, position)
join public.events e on e.slug = x.event_slug
join public.artists a on a.slug = x.artist_slug;

-- Published tracks need a link; demo tracks point at YouTube's home page.
insert into public.tracks (slug, title, kind, artist_id, artist_name, genre, duration_seconds, youtube_url, status, created_at)
select x.slug, x.title, x.kind::public.track_kind, a.id, a.name, x.genre, x.seconds, 'https://www.youtube.com/', 'published', x.created_at::timestamptz
from (values
  ('session-01', 'Session 01', 'session', 'artist-one', 'House', 4360, '2026-01-03'),
  ('guest-mix', 'Guest Mix', 'guest', 'artist-two', 'Progressive', 3490, '2026-01-02'),
  ('live-recording', 'Live Recording', 'live', 'artist-three', 'Techno', 5645, '2026-01-01')
) as x (slug, title, kind, artist_slug, genre, seconds, created_at)
join public.artists a on a.slug = x.artist_slug;

insert into public.articles (slug, category, title, subtitle, body, published_on, artist_id, status)
values
  ('in-conversation-with-artist-one', 'interview', 'In conversation with Artist One',
   'Demo teaser for a long-form interview.', 'Demo article text.', '2026-01-01',
   (select id from public.artists where slug = 'artist-one'), 'published'),
  ('rooms-worth-the-trip', 'locations', 'Rooms worth the trip', '', '', '2026-01-02', null, 'published');

insert into public.partners (name, position) values ('Demo Partner', 1);

insert into public.products (slug, title, body, category, price_gel, position, status) values
  ('logo-tee', 'Logo Tee', 'Demo product description.', 'tshirts', 60, 1, 'published'),
  ('hoodie', 'Hoodie', '', 'hoodies', 140, 2, 'published'),
  ('cap', 'Cap', '', 'caps', 45, 3, 'published'),
  ('tote-bag', 'Tote Bag', '', 'totes', 30, 4, 'published'),
  ('limited-tee', 'Limited Tee', '', 'limited', 90, 5, 'published'),
  ('sticker-pack', 'Sticker Pack', '', 'acc', 20, 6, 'published');

-- Every size × colour combination from the prototype; the limited tee is sold out (stock 0).
insert into public.product_variants (product_id, size, color, stock, position)
select p.id, s.size, c.color, x.stock, row_number() over (partition by p.id order by s.ord, c.ord)
from (values
  ('logo-tee', 'S,M,L,XL', 'Black,Orange', 10),
  ('hoodie', 'S,M,L,XL', 'Black', 10),
  ('limited-tee', 'M,L', 'Orange', 0)
) as x (product_slug, sizes, colors, stock)
join public.products p on p.slug = x.product_slug
cross join lateral unnest(string_to_array(x.sizes, ',')) with ordinality as s (size, ord)
cross join lateral unnest(string_to_array(x.colors, ',')) with ordinality as c (color, ord);

-- Products without a size option: one row per colour, or a single row with no options.
insert into public.product_variants (product_id, size, color, stock, position)
select p.id, '', coalesce(c.color, ''), x.stock, coalesce(c.ord, 1)
from (values ('cap', 'Black,Orange', 10), ('tote-bag', 'Bone', 10), ('sticker-pack', '', 10))
  as x (product_slug, colors, stock)
join public.products p on p.slug = x.product_slug
left join lateral unnest(nullif(string_to_array(x.colors, ','), '{}')) with ordinality as c (color, ord) on true;

-- Demo values matching the prototype (empty social links, placeholder email), so the visual tests
-- compare like with like. Production gets the real ones (migration 20261207120000).
update public.site_settings set value = '{"instagram": "", "youtube": "", "soundcloud": ""}' where key = 'social';
update public.site_settings set value = '{"email": "hello@example.com"}' where key = 'contact';
