-- Orders: placing, stock, status rules, totals. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(23);

create temp table placed as
select * from public.place_order(
  '{"name": "Ana", "email": "Ana@Example.com", "phone": "+995 555 000 000", "address": "Street 1", "city": "Tbilisi", "country": "Georgia"}',
  '[{"slug": "logo-tee", "size": "M", "color": "Black", "qty": 2}, {"slug": "sticker-pack", "size": "", "color": "", "qty": 1}]'
);
grant select on placed to authenticated;

select is((select total_gel from placed), 140.00::numeric, 'total = 2 × 60 + 1 × 20, priced from the database');
select is((select stock from public.product_variants v join public.products p on p.id = v.product_id
           where p.slug = 'logo-tee' and v.size = 'M' and v.color = 'Black'), 8, 'stock reserved (10 → 8)');
select is((select count(*)::int from public.order_items where order_id = (select order_id from placed)), 2, 'two order lines');
select is((select email from public.orders where id = (select order_id from placed)), 'ana@example.com', 'email stored lowercase');
select is((select number from public.orders where id = (select order_id from placed)), (select order_number from placed), 'order number returned');
select is((select count(*)::int from public.order_events where order_id = (select order_id from placed) and to_status = 'requested'), 1,
  'placing is recorded');

select throws_ok($$ select * from public.place_order('{"name":"A","email":"a@b.co","phone":"1","address":"x","city":"x","country":"x"}',
  '[{"slug":"limited-tee","size":"M","color":"Orange","qty":1}]') $$, 'P0002', 'insufficient:Limited Tee', 'sold-out variant refused');
select throws_ok($$ select * from public.place_order('{"name":"A","email":"a@b.co","phone":"1","address":"x","city":"x","country":"x"}',
  '[{"slug":"logo-tee","size":"S","color":"Black","qty":6},{"slug":"logo-tee","size":"S","color":"Black","qty":6}]') $$,
  'P0002', 'insufficient:Logo Tee', 'the same item twice cannot oversell');
select throws_ok($$ select * from public.place_order('{"name":"A","email":"a@b.co","phone":"1","address":"x","city":"x","country":"x"}',
  '[{"slug":"no-such-product","size":"","color":"","qty":1}]') $$, 'P0001', 'unavailable:no-such-product', 'unknown product refused');
update public.products set status = 'draft' where slug = 'cap';
select throws_ok($$ select * from public.place_order('{"name":"A","email":"a@b.co","phone":"1","address":"x","city":"x","country":"x"}',
  '[{"slug":"cap","size":"","color":"Black","qty":1}]') $$, 'P0001', 'unavailable:cap', 'unpublished product refused');
select throws_ok($$ select * from public.place_order('{"name":"A","email":"a@b.co","phone":"1","address":"x","city":"x","country":"x"}',
  '[{"slug":"logo-tee","size":"M","color":"Black","qty":11}]') $$, '22023', null, 'more than 10 of an item refused');

select throws_ok($$ select * from public.place_order('{"name":"A","email":"a@b.co","phone":"1","address":"x","city":"x","country":"x"}',
  '[{"slug":"logo-tee","size":"S","color":"Black","qty":"2"}]') $$, '22023', null, 'quantity must be a number');
select throws_ok($$ select * from public.place_order('{"name":"A","email":"a@b.co","phone":"1","address":"x","city":"x","country":"x"}',
  '[{"slug":"logo-tee","size":"S","color":"Black","qty":10},{"slug":"logo-tee","size":"M","color":"Black","qty":8},{"slug":"hoodie","size":"S","color":"Black","qty":3}]') $$,
  'P0003', 'too_many_items', 'more than 20 items in one order refused');

-- Unanswered requests expire after 72 hours and give their stock back.
create temp table stale as
select * from public.place_order('{"name":"B","email":"b@b.co","phone":"1","address":"x","city":"x","country":"x"}',
  '[{"slug":"hoodie","size":"XL","color":"Black","qty":3}]');
update public.orders set created_at = now() - interval '73 hours' where id = (select order_id from stale);
select is(public.expire_order_requests(), 1, 'one stale request expired');
select is((select stock from public.product_variants v join public.products p on p.id = v.product_id
           where p.slug = 'hoodie' and v.size = 'XL'), 10, 'its stock returned');

set local role anon;
select throws_ok($$ select * from public.place_order('{}', '[]') $$, '42501', null, 'visitors cannot call place_order');
reset role;

-- Status rules, as an editor
insert into auth.users (id, email, aud, role) values
  ('00000000-0000-0000-0000-0000000000a9', 'orders-editor@test.local', 'authenticated', 'authenticated');
insert into public.admins (user_id) values ('00000000-0000-0000-0000-0000000000a9');
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a9", "role": "authenticated"}';

select throws_ok($$ select * from public.place_order('{}', '[]') $$, '42501', null, 'editors cannot call place_order either');
select throws_ok($$ update public.orders set status = 'paid' where id = (select order_id from placed) $$, '23514', null,
  'requested cannot jump to paid');
select lives_ok($$ update public.orders set status = 'confirmed' where id = (select order_id from placed) $$, 'requested → confirmed');
select lives_ok($$ update public.orders set status = 'cancelled' where id = (select order_id from placed) $$, 'confirmed → cancelled');
reset role;

select is((select stock from public.product_variants v join public.products p on p.id = v.product_id
           where p.slug = 'logo-tee' and v.size = 'M' and v.color = 'Black'), 10, 'cancelling returns the stock (8 → 10)');
select is((select count(*)::int from public.order_events where order_id = (select order_id from placed)
           and changed_by = '00000000-0000-0000-0000-0000000000a9'), 2, 'status changes recorded with the editor');

set constraints order_subtotal_matches immediate;
select throws_ok($$ update public.orders set subtotal_gel = 1 where id = (select order_id from placed) $$, '23514', null,
  'subtotal must match the lines');

select * from finish();
rollback;
