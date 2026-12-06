-- Stricter email format (security review): no <, >, quotes, commas or semicolons, so a value
-- can't smuggle a display name or a second recipient into email headers. Mirrors the form check.
alter domain public.email_address drop constraint email_format;
alter domain public.email_address add constraint email_format
  check (value ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$' and char_length(value) <= 254);
