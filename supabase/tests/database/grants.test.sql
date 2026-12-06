-- The server's secret key must reach every table it writes (forms, orders, rate limits); visitors
-- must not. Hosted projects grant nothing automatically, and neither does the local config.
begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

select ok(has_table_privilege('service_role', 'public.rate_limits', 'insert'), 'server can record rate limits');
select ok(has_table_privilege('service_role', 'public.messages', 'insert'), 'server can save contact messages');
select ok(has_table_privilege('service_role', 'public.subscribers', 'update'), 'server can confirm subscribers');
select ok(has_table_privilege('service_role', 'public.orders', 'select'), 'server can read orders');
select ok(not has_table_privilege('anon', 'public.messages', 'select'), 'visitors cannot read messages');
select ok(not has_table_privilege('anon', 'public.orders', 'select'), 'visitors cannot read orders');

select * from finish();
rollback;
