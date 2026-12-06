-- Orders (Release 1: order requests, no online payment).
--
-- * place_order() is the only way an order is created: called by the server with the secret key
--   after validation. In one transaction it locks the chosen variants, checks and reserves stock,
--   prices every line from the database (never from the browser) and saves the order.
-- * Status moves only forward: requested → confirmed → paid → fulfilled, or → cancelled from any
--   open state. Cancelling returns the reserved stock. Every change is recorded in order_events.
-- * The subtotal must always equal the sum of the lines (checked when each transaction commits).

-- ───────── Status history ─────────
create table public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  from_status public.order_status,
  to_status public.order_status not null,
  changed_by uuid references auth.users (id) on delete set null, -- null = placed by a customer
  created_at timestamptz not null default now()
);
create index on public.order_events (order_id, created_at);
create index on public.order_events (changed_by);

alter table public.order_events enable row level security;
create policy "editors read" on public.order_events for select to authenticated
  using ((select public.is_admin()));
revoke all on public.order_events from anon, authenticated;
grant select on public.order_events to authenticated;

-- ───────── Status rules ─────────
create function public.order_status_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = old.status then
    return new;
  end if;
  if not (
    (old.status = 'requested' and new.status in ('confirmed', 'cancelled'))
    or (old.status = 'confirmed' and new.status in ('paid', 'cancelled'))
    or (old.status = 'paid' and new.status in ('fulfilled', 'cancelled'))
  ) then
    raise exception 'An order can''t go from % to %.', old.status, new.status
      using errcode = '23514', hint = 'order_status_transition';
  end if;

  -- Cancelling puts the reserved items back in stock.
  if new.status = 'cancelled' then
    update public.product_variants v
    set stock = v.stock + i.qty
    from (
      select variant_id, sum(qty)::int as qty
      from public.order_items
      where order_id = new.id and variant_id is not null
      group by variant_id
    ) i
    where v.id = i.variant_id;
  end if;

  insert into public.order_events (order_id, from_status, to_status, changed_by)
  values (new.id, old.status, new.status, auth.uid());
  return new;
end $$;

create trigger order_status_change before update of status on public.orders
  for each row execute function public.order_status_change();

revoke execute on function public.order_status_change() from public, anon, authenticated;

-- ───────── Totals always add up ─────────
create function public.check_order_subtotal() returns trigger
language plpgsql set search_path = '' as $$
declare
  v_order uuid;
  v_subtotal numeric;
  v_lines numeric;
begin
  if tg_table_name = 'orders' then
    v_order := new.id;
  elsif tg_op = 'DELETE' then
    v_order := old.order_id;
  else
    v_order := new.order_id;
  end if;
  select subtotal_gel into v_subtotal from public.orders where id = v_order;
  if not found then
    return null; -- order deleted (cascade)
  end if;
  select coalesce(sum(line_total_gel), 0) into v_lines from public.order_items where order_id = v_order;
  if v_subtotal <> v_lines then
    raise exception 'Order subtotal % does not match its lines (%).', v_subtotal, v_lines
      using errcode = '23514', hint = 'order_subtotal';
  end if;
  return null;
end $$;

create constraint trigger order_subtotal_matches after insert or update on public.orders
  deferrable initially deferred for each row execute function public.check_order_subtotal();
create constraint trigger order_items_subtotal_matches after insert or update or delete on public.order_items
  deferrable initially deferred for each row execute function public.check_order_subtotal();

revoke execute on function public.check_order_subtotal() from public, anon, authenticated;

-- ───────── Placing an order ─────────
-- p_customer: {name, email, phone, address, city, country, note?}
-- p_lines:    [{slug, size, color, qty}, ...]  (the cart, as the browser keeps it)
-- Errors (raised, transaction rolled back):
--   P0001 'unavailable:<slug>'      product or option no longer sold
--   P0002 'insufficient:<title>'    not enough stock for the quantity
--   P0003 'too_many_items'          more than 20 items in one order
--   22023 'invalid_cart'            malformed cart
-- Lines for the same option are merged and locked in a fixed order, so two orders for the same
-- items can't deadlock each other.
create function public.place_order(p_customer jsonb, p_lines jsonb)
returns table (order_id uuid, order_number bigint, total_gel numeric)
language plpgsql set search_path = '' as $$
declare
  v_line record;
  v_variant record;
  v_order uuid;
  v_number bigint;
  v_subtotal numeric := 0;
  v_items jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) = 0 or jsonb_array_length(p_lines) > 20 then
    raise exception 'invalid_cart' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_lines) l
    where case when jsonb_typeof(l -> 'qty') = 'number'
               then (l ->> 'qty')::numeric not between 1 and 10
                 or (l ->> 'qty')::numeric <> trunc((l ->> 'qty')::numeric)
               else true end
  ) then
    raise exception 'invalid_cart' using errcode = '22023';
  end if;
  -- One person's order request; larger orders go through the team.
  if (select sum((l ->> 'qty')::int) from jsonb_array_elements(p_lines) l) > 20 then
    raise exception 'too_many_items' using errcode = 'P0003';
  end if;

  for v_line in
    select coalesce(l ->> 'slug', '') as slug, coalesce(l ->> 'size', '') as size,
           coalesce(l ->> 'color', '') as color, sum((l ->> 'qty')::int)::int as qty
      from jsonb_array_elements(p_lines) l
     group by 1, 2, 3
     order by 1, 2, 3
  loop
    select v.id, v.stock, v.size, v.color, p.id as product_id, p.title, p.price_gel
      into v_variant
      from public.product_variants v
      join public.products p on p.id = v.product_id
     where p.slug = v_line.slug
       and v.size = v_line.size
       and v.color = v_line.color
       and public.is_live(p.status, p.publish_at)
       for update of v;
    if not found then
      raise exception 'unavailable:%', v_line.slug using errcode = 'P0001';
    end if;
    if v_variant.stock < v_line.qty then
      raise exception 'insufficient:%', v_variant.title using errcode = 'P0002';
    end if;

    update public.product_variants set stock = stock - v_line.qty where id = v_variant.id;
    v_subtotal := v_subtotal + v_variant.price_gel * v_line.qty;
    v_items := v_items || jsonb_build_object(
      'product_id', v_variant.product_id, 'variant_id', v_variant.id, 'product_title', v_variant.title,
      'size', v_variant.size, 'color', v_variant.color, 'unit_price_gel', v_variant.price_gel, 'qty', v_line.qty);
  end loop;

  insert into public.orders (name, email, phone, address, city, country, note, subtotal_gel, shipping_gel)
  values (
    p_customer ->> 'name', lower(p_customer ->> 'email'), p_customer ->> 'phone', p_customer ->> 'address',
    p_customer ->> 'city', p_customer ->> 'country', coalesce(p_customer ->> 'note', ''), v_subtotal, 0)
  returning id, number into v_order, v_number;

  insert into public.order_items (order_id, product_id, variant_id, product_title, size, color, unit_price_gel, qty)
  select v_order, (i ->> 'product_id')::uuid, (i ->> 'variant_id')::uuid, i ->> 'product_title',
         i ->> 'size', i ->> 'color', (i ->> 'unit_price_gel')::numeric, (i ->> 'qty')::int
    from jsonb_array_elements(v_items) as i;

  insert into public.order_events (order_id, from_status, to_status) values (v_order, null, 'requested');

  return query select v_order, v_number, v_subtotal;
end $$;

revoke execute on function public.place_order(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb) to service_role;

-- ───────── Unanswered requests expire ─────────
-- Order requests the team hasn't confirmed within 72 hours are cancelled, which returns their
-- stock (so fake orders can't keep items "sold out"). Run by the 10-minute cron (/api/revalidate).
create function public.expire_order_requests() returns int
language plpgsql set search_path = '' as $$
declare
  v_count int;
begin
  update public.orders set status = 'cancelled'
   where status = 'requested' and created_at < now() - interval '72 hours';
  get diagnostics v_count = row_count;
  return v_count;
end $$;

revoke execute on function public.expire_order_requests() from public, anon, authenticated;
grant execute on function public.expire_order_requests() to service_role;
