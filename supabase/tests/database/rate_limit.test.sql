-- Form rate limiting. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

select is(public.hit_rate_limit('t:a', 3, 600), true, '1st hit allowed');
select is(public.hit_rate_limit('t:a', 3, 600), true, '2nd hit allowed');
select is(public.hit_rate_limit('t:a', 3, 600), true, '3rd hit allowed');
select is(public.hit_rate_limit('t:a', 3, 600), false, '4th hit over the limit is refused');
select is(public.hit_rate_limit('t:b', 3, 600), true, 'other keys are counted separately');

update public.rate_limits set window_start = now() - interval '11 minutes' where key = 't:a';
select is(public.hit_rate_limit('t:a', 3, 600), true, 'a new window starts after it expires');

set local role anon;
select throws_ok($$ select public.hit_rate_limit('x', 1, 60) $$, '42501', null, 'visitors cannot call it');
reset role;

select * from finish();
rollback;
