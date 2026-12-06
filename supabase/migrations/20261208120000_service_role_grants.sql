-- The server's secret key (role service_role) saves form submissions and orders, runs the rate
-- limits and the daily job. Hosted Supabase projects no longer grant the API roles access to new
-- tables automatically (local projects did), so grant it explicitly. anon and authenticated keep
-- only the narrow grants from the schema migration.
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
