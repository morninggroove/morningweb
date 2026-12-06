-- Access rules (RLS + grants) and key constraints. Run with: npx supabase test db
-- Runs against the seeded local database inside a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select plan(45);

-- ───────── Fixtures (created as the table owner, so RLS does not apply here) ─────────
insert into auth.users (id, email, aud, role) values
  ('00000000-0000-0000-0000-0000000000a1', 'editor@test.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000b2', 'visitor@test.local', 'authenticated', 'authenticated');
insert into public.admins (user_id) values ('00000000-0000-0000-0000-0000000000a1');

insert into public.artists (slug, name, status, publish_at) values
  ('t-draft', 'Draft Artist', 'draft', null),
  ('t-future', 'Future Artist', 'scheduled', now() + interval '1 day'),
  ('t-due', 'Due Artist', 'scheduled', now() - interval '1 minute');
insert into public.events (id, slug, title, status) values
  ('00000000-0000-0000-0000-0000000000e1', 't-draft-event', 'Draft event', 'draft');
insert into public.event_artists (event_id, artist_id)
  select '00000000-0000-0000-0000-0000000000e1', id from public.artists where slug = 'artist-one';
insert into public.products (id, slug, title, category, price_gel, status) values
  ('00000000-0000-0000-0000-0000000000f1', 't-draft-product', 'Draft product', 'caps', 1, 'draft');
insert into public.product_variants (product_id) values ('00000000-0000-0000-0000-0000000000f1');
insert into public.partners (name, visible) values ('Hidden Partner', false);
insert into public.media (id, path) values
  ('00000000-0000-0000-0000-0000000000d1', 'test/draft-poster.jpg'),
  ('00000000-0000-0000-0000-0000000000d2', 'test/live-portrait.jpg');
update public.events set poster_id = '00000000-0000-0000-0000-0000000000d1' where slug = 't-draft-event';
update public.artists set portrait_id = '00000000-0000-0000-0000-0000000000d2' where slug = 'artist-one';
insert into public.messages (name, email, message) values ('Ana', 'ana@example.com', 'Hello');
insert into public.orders (id, name, email, phone, address, city, country, subtotal_gel, shipping_gel) values
  ('00000000-0000-0000-0000-0000000000c1', 'Ana', 'ana@example.com', '+995 555 000 000', 'Street 1',
   'Tbilisi', 'Georgia', 60, 5);

-- ───────── Visitors (anon) ─────────
set local role anon;

select is((select count(*)::int from public.artists where slug = 'artist-one'), 1, 'anon: sees published artist');
select is((select count(*)::int from public.artists where slug = 't-draft'), 0, 'anon: draft artist hidden');
select is((select count(*)::int from public.artists where slug = 't-future'), 0, 'anon: scheduled artist hidden before publish_at');
select is((select count(*)::int from public.artists where slug = 't-due'), 1, 'anon: scheduled artist visible after publish_at');
select is((select count(*)::int from public.events where slug = 't-draft-event'), 0, 'anon: draft event hidden');
select is((select count(*)::int from public.event_artists where event_id = '00000000-0000-0000-0000-0000000000e1'), 0,
  'anon: lineup of a draft event hidden');
select is((select count(*)::int from public.product_variants where product_id = '00000000-0000-0000-0000-0000000000f1'), 0,
  'anon: variants of a draft product hidden');
select is((select count(*)::int from public.product_variants), 18, 'anon: sees all 18 seeded variants');
select is((select count(*)::int from public.partners where name = 'Hidden Partner'), 0, 'anon: hidden partner not listed');
select throws_ok($$ select stock from public.product_variants $$, '42501', null, 'anon: stock counts are private');
select is((select count(*)::int from public.product_variants where not in_stock), 2, 'anon: sees sold-out flag (limited tee M, L)');
select is((select count(*)::int from public.media where id = '00000000-0000-0000-0000-0000000000d1'), 0,
  'anon: poster of a draft event is not listed');
select is((select count(*)::int from public.media where id = '00000000-0000-0000-0000-0000000000d2'), 1,
  'anon: portrait of a published artist is listed');
select is((select count(*)::int from public.site_settings where key in ('social', 'contact')), 2, 'anon: reads site settings');
select is((select phase from public.event_listing where slug = 'island-session'), 'past', 'event_listing: dated past event is past');
select is((select phase from public.event_listing where slug = 'morning-groove-sessions'), 'upcoming', 'event_listing: TBA event is upcoming');
select is((select count(*)::int from public.event_listing where slug = 't-draft-event'), 0, 'event_listing: respects RLS');

select throws_ok($$ select * from public.messages $$, '42501', null, 'anon: cannot read messages');
select throws_ok($$ select * from public.orders $$, '42501', null, 'anon: cannot read orders');
select throws_ok($$ select * from public.subscribers $$, '42501', null, 'anon: cannot read subscribers');
select throws_ok($$ select * from public.admins $$, '42501', null, 'anon: cannot read editors');
select throws_ok($$ insert into public.messages (name, email, message) values ('x', 'x@y.co', 'x') $$, '42501', null,
  'anon: cannot write messages directly (server does it)');
select throws_ok($$ insert into public.subscribers (email) values ('x@y.co') $$, '42501', null, 'anon: cannot subscribe directly');
select throws_ok($$ insert into public.artists (slug, name) values ('x', 'x') $$, '42501', null, 'anon: cannot create content');

reset role;

-- ───────── Signed in, not an editor ─────────
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000b2", "role": "authenticated"}';

select is((select count(*)::int from public.artists where slug = 't-draft'), 0, 'non-editor: draft hidden');
select is((select count(*)::int from public.messages), 0, 'non-editor: sees no messages');
select is((select count(*)::int from public.admins), 0, 'non-editor: has no editor row');
select throws_ok($$ insert into public.artists (slug, name) values ('x', 'x') $$, '42501', null, 'non-editor: cannot create content');
update public.artists set name = 'Hacked' where slug = 'artist-one';

reset role;
select is((select name from public.artists where slug = 'artist-one'), 'Artist One', 'non-editor: update silently changes nothing');

-- ───────── Editor ─────────
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';

select is((select count(*)::int from public.artists where slug = 't-draft'), 1, 'editor: sees drafts');
select is((select count(*)::int from public.messages where email = 'ana@example.com' and message = 'Hello'), 1,
  'editor: reads inbox');
select ok((select count(*) from public.admins where user_id = '00000000-0000-0000-0000-0000000000a1') = 1,
  'editor: sees editor list');
select lives_ok($$ insert into public.artists (slug, name) values ('t-new', 'New Artist') $$, 'editor: creates content');
select lives_ok($$ update public.orders set status = 'confirmed' where id = '00000000-0000-0000-0000-0000000000c1' $$,
  'editor: updates order status');
select throws_ok($$ update public.orders set subtotal_gel = 1 where id = '00000000-0000-0000-0000-0000000000c1' $$, '42501', null,
  'editor: cannot re-price an order');
select throws_ok($$ delete from public.orders where id = '00000000-0000-0000-0000-0000000000c1' $$, '42501', null,
  'editor: cannot delete an order');

reset role;

-- ───────── Constraints ─────────
select throws_ok($$ insert into public.artists (slug, name) values ('Bad Slug', 'x') $$, '23514', null, 'slug format enforced');
select throws_ok($$ insert into public.artists (slug, name, status) values ('t-sched', 'x', 'scheduled') $$, '23514', null,
  'scheduled content needs publish_at');
select throws_ok($$ insert into public.subscribers (email) values ('Upper@Example.com') $$, '23514', null,
  'subscriber emails stored lowercase');
select throws_ok($$ insert into public.subscribers (email) values ('support<a@evil.com>') $$, '23514', null,
  'email addresses cannot carry a display name or brackets');
select is((select total_gel from public.orders where id = '00000000-0000-0000-0000-0000000000c1'), 65.00::numeric,
  'order total = subtotal + shipping');
select is((select public from storage.buckets where id = 'media'), true, 'media bucket exists and is public');
select throws_ok($$ update public.site_settings set value = '{"instagram": "javascript:alert(1)"}' where key = 'social' $$,
  '23514', null, 'site links must be http(s)');
select lives_ok($$ update public.site_settings set value = '{"instagram": "https://instagram.com/x", "youtube": ""}' where key = 'social' $$,
  'normal site links are accepted');
select throws_ok($$ insert into public.tracks (slug, title, status) values ('t-nolink', 'x', 'published') $$, '23514', null,
  'published track needs a YouTube or SoundCloud link');

select * from finish();
rollback;
