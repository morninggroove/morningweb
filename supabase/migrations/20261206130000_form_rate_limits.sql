-- Rate limiting for public forms (contact, newsletter, booking, orders).
-- The server calls hit_rate_limit() with the service role before saving a submission.
-- Keys are SHA-256 hashes of "form:client address", so no IP addresses are stored.

create table public.rate_limits (
  key text primary key check (char_length(key) between 1 and 128),
  window_start timestamptz not null default now(),
  hits int not null default 0 check (hits >= 0)
);

-- No policies and no grants: only the service role (which bypasses RLS) can touch it.
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;

-- Counts one hit for p_key and returns true while the key is within p_max hits per window.
create function public.hit_rate_limit(p_key text, p_max int, p_window_seconds int) returns boolean
language plpgsql set search_path = '' as $$
declare
  v_hits int;
  v_window interval := make_interval(secs => p_window_seconds);
begin
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, now(), 1)
  on conflict (key) do update set
    hits = case when r.window_start < now() - v_window then 1 else r.hits + 1 end,
    window_start = case when r.window_start < now() - v_window then now() else r.window_start end
  returning hits into v_hits;

  -- Occasionally clear out stale keys so the table stays small.
  if random() < 0.02 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_hits <= p_max;
end $$;

revoke execute on function public.hit_rate_limit(text, int, int) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, int, int) to service_role;
