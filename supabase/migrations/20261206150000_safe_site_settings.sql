-- Site settings are rendered as links on every page. Enforce in the database (not only in the
-- admin form) that social links are http(s) and the contact email is a plain address, so a
-- javascript: link can't be stored even by calling the API directly.
create function public.settings_value_ok(p_key text, p_value jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select case p_key
    when 'social' then (
      select bool_and(coalesce(p_value ->> k, '') = '' or (p_value ->> k) ~* '^https?://[^\s"<>]+$')
      from unnest(array['instagram', 'youtube', 'soundcloud']) as k
    )
    when 'contact' then coalesce(p_value ->> 'email', '') = ''
      or (p_value ->> 'email') ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$'
    else true
  end
$$;

alter table public.site_settings
  add constraint site_settings_value_safe check (public.settings_value_ok(key, value));
