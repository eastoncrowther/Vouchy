-- What the app calls: search_deals and redeem_deal.

-- Whether a location is open at a given local date and time.
create function private.is_open(p_location_id uuid, p_local timestamp) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1
    from public.location_hours h
    where h.location_id = p_location_id
      and (
        (
          h.weekday = extract(dow from p_local)
          and p_local::time >= h.opens_at
          and (p_local::time < h.closes_at or h.closes_at <= h.opens_at)
        )
        -- Still open from yesterday, after midnight.
        or (
          h.weekday = extract(dow from p_local - interval '1 day')
          and h.closes_at <= h.opens_at
          and p_local::time < h.closes_at
        )
      )
  );
$$;

-- Whether a deal can be used right now at a location. Checked explicitly, not only through
-- access rules, so staff don't see drafts in the app.
create function private.is_live(p_deal public.deals, p_business public.businesses, p_location public.locations)
returns boolean
language sql stable set search_path = '' as $$
  select p_deal.status = 'active'
    and p_deal.starts_at <= now()
    and (p_deal.expires_at is null or p_deal.expires_at > now())
    and p_business.status = 'active'
    and p_location.is_active
    and (
      p_deal.all_locations
      or exists (
        select 1 from public.deal_locations dl
        where dl.deal_id = p_deal.id and dl.location_id = p_location.id
      )
    );
$$;

grant execute on function
  private.is_open(uuid, timestamp),
  private.is_live(public.deals, public.businesses, public.locations)
to anon, authenticated;

-- Live deals matching every filter, each at its closest matching location, nearest first.
create function public.search_deals(
  p_latitude double precision,
  p_longitude double precision,
  p_category text default null,
  p_subcategory text default null,
  p_kind text default null,
  p_open_now boolean default false,
  p_featured_only boolean default false,
  p_deal_ids uuid[] default null,
  p_limit integer default 200
)
returns table (
  deal_id uuid,
  title text,
  description text,
  kind text,
  percent_off integer,
  amount_off_cents integer,
  image_path text,
  image_blurhash text,
  is_featured boolean,
  max_redemptions integer,
  limit_period text,
  blackout_days smallint[],
  fine_print text[],
  expires_at timestamptz,
  business_id uuid,
  business_name text,
  business_tagline text,
  category_id text,
  category_name text,
  subcategory_ids text[],
  location_id uuid,
  location_name text,
  street text,
  city text,
  region text,
  postal_code text,
  phone text,
  time_zone text,
  distance_miles double precision,
  hours jsonb
)
language sql stable security invoker set search_path = '' as $$
  with nearest as (
    select distinct on (d.id)
      d as deal, b as business, l as location, a.time_zone,
      extensions.st_distance(
        extensions.st_setsrid(extensions.st_makepoint(l.longitude, l.latitude), 4326)::extensions.geography,
        extensions.st_setsrid(extensions.st_makepoint(p_longitude, p_latitude), 4326)::extensions.geography
      ) / 1609.344 as miles
    from public.deals d
    join public.businesses b on b.id = d.business_id
    join public.locations l on l.business_id = b.id
    join public.areas a on a.id = l.area_id and a.is_active
    where private.is_live(d, b, l)
      and (p_category is null or b.category_id = p_category)
      and (p_subcategory is null or exists (
        select 1 from public.business_subcategories bs
        where bs.business_id = b.id and bs.subcategory_id = p_subcategory
      ))
      and (p_kind is null or d.kind = p_kind)
      and (not p_featured_only or d.is_featured)
      and (p_deal_ids is null or d.id = any (p_deal_ids))
      and (not p_open_now or private.is_open(l.id, now() at time zone a.time_zone))
    order by d.id, miles, l.id
  )
  select
    (n.deal).id, (n.deal).title, (n.deal).description, (n.deal).kind,
    (n.deal).percent_off, (n.deal).amount_off_cents,
    -- Keep each photo with its own placeholder.
    coalesce((n.deal).image_path, (n.business).image_path),
    case when (n.deal).image_path is not null then (n.deal).image_blurhash else (n.business).image_blurhash end,
    (n.deal).is_featured, (n.deal).max_redemptions, (n.deal).limit_period,
    (n.deal).blackout_days, (n.deal).fine_print, (n.deal).expires_at,
    (n.business).id, (n.business).name, (n.business).tagline,
    c.id, c.name,
    array(
      select bs.subcategory_id from public.business_subcategories bs
      where bs.business_id = (n.business).id order by bs.subcategory_id
    ),
    (n.location).id, (n.location).name, (n.location).street, (n.location).city,
    (n.location).region, (n.location).postal_code, (n.location).phone,
    n.time_zone, n.miles,
    coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'weekday', h.weekday,
          'open', to_char(h.opens_at, 'HH24:MI'),
          'close', to_char(h.closes_at, 'HH24:MI')
        ) order by h.weekday, h.opens_at
      )
      from public.location_hours h where h.location_id = (n.location).id
    ), '[]'::jsonb)
  from nearest n
  join public.categories c on c.id = (n.business).category_id
  order by n.miles, (n.deal).id
  limit least(greatest(p_limit, 1), 500);
$$;
grant execute on function public.search_deals to anon, authenticated;

-- Redeems a deal for the signed-in member. Fails with one of these messages:
-- not_signed_in, membership_required, deal_unavailable, excluded_day, limit_reached.
create function public.redeem_deal(p_deal_id uuid, p_location_id uuid, p_request_id uuid)
returns table (
  redemption_id uuid,
  confirmation_code text,
  redeemed_at timestamptz,
  deal_title text,
  server_time timestamptz
)
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_user uuid := auth.uid();
  v_deal public.deals;
  v_business public.businesses;
  v_location public.locations;
  v_today date;
  v_period_start date;
  v_used integer;
  v_redemption public.redemptions;
begin
  if v_user is null then
    raise exception 'not_signed_in';
  end if;

  -- One redemption at a time per member and deal, so two phones can't both pass the limit check.
  perform pg_advisory_xact_lock(hashtextextended(v_user::text || p_deal_id::text, 0));

  -- A retry of the same tap returns the original redemption.
  select r.* into v_redemption from public.redemptions r
  where r.user_id = v_user and r.request_id = p_request_id and r.deal_id = p_deal_id;

  if not found then
    if not exists (
      select 1 from public.memberships m
      where m.user_id = v_user
        and m.status = 'active'
        and m.current_period_start <= now()
        and (m.current_period_end is null or m.current_period_end > now())
    ) then
      raise exception 'membership_required';
    end if;

    select d.* into v_deal from public.deals d where d.id = p_deal_id;
    select b.* into v_business from public.businesses b where b.id = v_deal.business_id;
    select l.* into v_location from public.locations l
    where l.id = p_location_id and l.business_id = v_deal.business_id;
    select (now() at time zone a.time_zone)::date into v_today
    from public.areas a where a.id = v_location.area_id and a.is_active;

    if v_today is null or private.is_live(v_deal, v_business, v_location) is not true then
      raise exception 'deal_unavailable';
    end if;
    if extract(dow from v_today)::smallint = any (v_deal.blackout_days) then
      raise exception 'excluded_day';
    end if;

    v_period_start := case v_deal.limit_period
      when 'lifetime' then '-infinity'::date
      else date_trunc(v_deal.limit_period, v_today::timestamp)::date
    end;
    select count(*) into v_used from public.redemptions r
    where r.user_id = v_user and r.deal_id = p_deal_id and r.local_date >= v_period_start;
    if v_used >= v_deal.max_redemptions then
      raise exception 'limit_reached';
    end if;

    insert into public.redemptions (
      user_id, deal_id, location_id, business_id, request_id, confirmation_code, local_date,
      deal_title, deal_kind, percent_off, amount_off_cents
    ) values (
      v_user, v_deal.id, v_location.id, v_business.id, p_request_id,
      upper(substr(md5(gen_random_uuid()::text), 1, 6)), v_today,
      v_deal.title, v_deal.kind, v_deal.percent_off, v_deal.amount_off_cents
    ) returning * into v_redemption;
  end if;

  return query select
    v_redemption.id, v_redemption.confirmation_code, v_redemption.redeemed_at,
    v_redemption.deal_title, clock_timestamp();
end $$;
grant execute on function public.redeem_deal to authenticated;
