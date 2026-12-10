-- Deals and businesses: everything the app shows to the public once it is live.

create extension if not exists postgis with schema extensions;

-- Nothing is reachable through the API unless a later migration grants it explicitly.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon, authenticated;

-- Internal helpers. This schema is not exposed through the API.
create schema private;

create table public.areas (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  -- An unknown time zone name raises an error here, so a typo can't be saved.
  time_zone text not null check ((timestamptz '2026-01-01 00:00+00' at time zone time_zone) is not null),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
comment on table public.areas is 'Places Vouchy operates in. The coordinates are the center used when someone does not share their location.';

create table public.categories (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table public.subcategories (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id text not null references public.categories (id),
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  unique (id, category_id)
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name <> ''),
  tagline text not null default '',
  category_id text not null references public.categories (id),
  image_path text,
  image_blurhash text,
  website text,
  status text not null default 'draft' check (status in ('draft', 'active', 'paused', 'ended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, category_id)
);
comment on column public.businesses.image_path is 'Path in the photos bucket, or a full https:// URL.';

-- category_id is repeated so the foreign keys can reject a type from another category.
create table public.business_subcategories (
  business_id uuid not null,
  subcategory_id text not null,
  category_id text not null,
  primary key (business_id, subcategory_id),
  foreign key (business_id, category_id) references public.businesses (id, category_id),
  foreign key (subcategory_id, category_id) references public.subcategories (id, category_id)
);
comment on column public.business_subcategories.category_id is 'Filled in automatically from the subcategory.';

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id),
  area_id text not null references public.areas (id),
  name text,
  street text not null,
  city text not null,
  region text not null check (region ~ '^[A-Z]{2}$'),
  postal_code text not null,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, business_id)
);
comment on column public.locations.name is 'Optional label that tells locations of one business apart, such as "Downtown Summerlin".';
create index locations_business_id_idx on public.locations (business_id);

create table public.location_hours (
  id bigint generated always as identity primary key,
  location_id uuid not null references public.locations (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  opens_at time not null,
  closes_at time not null,
  check (opens_at <> closes_at),
  unique (location_id, weekday, opens_at)
);
comment on table public.location_hours is 'One row per open period in local time; no row means closed. 0 = Sunday. A closing time at or before the opening time is on the next day. Open all day is 00:00 to 24:00.';

create table public.deals (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id),
  title text not null check (title <> ''),
  description text not null default '',
  kind text not null check (kind in ('bogo', 'free', 'percent_off', 'amount_off')),
  percent_off integer check (percent_off between 1 and 100),
  amount_off_cents integer check (amount_off_cents > 0),
  image_path text,
  image_blurhash text,
  is_featured boolean not null default false,
  max_redemptions integer not null default 1 check (max_redemptions > 0),
  limit_period text not null default 'month' check (limit_period in ('day', 'week', 'month', 'lifetime')),
  blackout_days smallint[] not null default '{}' check (blackout_days <@ '{0,1,2,3,4,5,6}'::smallint[]),
  fine_print text[] not null default '{}',
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  all_locations boolean not null default true,
  status text not null default 'draft' check (status in ('draft', 'active', 'paused', 'ended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, business_id),
  constraint deals_value_matches_kind check (
    (kind = 'percent_off') = (percent_off is not null)
    and (kind = 'amount_off') = (amount_off_cents is not null)
  ),
  constraint deals_dates_in_order check (expires_at > starts_at)
);
comment on column public.deals.max_redemptions is 'How many times one member can redeem within limit_period.';
comment on column public.deals.blackout_days is 'Weekdays the deal is not valid. 0 = Sunday.';
comment on column public.deals.image_path is 'Path in the photos bucket, or a full https:// URL. The business photo is used when empty.';
comment on column public.deals.expires_at is 'Empty means the deal has no end date.';
comment on column public.deals.all_locations is 'When false, only the locations listed in deal_locations honor this deal.';
create index deals_business_id_idx on public.deals (business_id);

-- business_id is repeated so the foreign keys can reject another business's location.
create table public.deal_locations (
  deal_id uuid not null,
  location_id uuid not null,
  business_id uuid not null,
  primary key (deal_id, location_id),
  foreign key (deal_id, business_id) references public.deals (id, business_id),
  foreign key (location_id, business_id) references public.locations (id, business_id)
);
comment on column public.deal_locations.business_id is 'Filled in automatically from the deal.';

create table public.business_private (
  business_id uuid primary key references public.businesses (id),
  contact_name text,
  contact_email text,
  contact_phone text,
  agreement_signed_on date,
  agreement_ends_on date,
  notes text,
  updated_at timestamptz not null default now()
);
comment on table public.business_private is 'Staff only. Never shown in the app.';

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create table public.change_log (
  id bigint generated always as identity primary key,
  table_name text not null,
  row_id uuid not null,
  action text not null,
  changed_at timestamptz not null default now(),
  changed_by uuid references auth.users (id) on delete set null
);
comment on table public.change_log is 'Who changed which business, location or deal, and when. changed_by is empty for changes made in the Supabase dashboard.';
create index change_log_row_id_idx on public.change_log (row_id, changed_at desc);

create function private.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create function private.log_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.change_log (table_name, row_id, action, changed_by)
  values (
    tg_table_name,
    (case when tg_op = 'DELETE' then old.id else new.id end),
    lower(tg_op),
    (select auth.uid())
  );
  return null;
end $$;

create trigger set_updated_at before update on public.businesses for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.locations for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.deals for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.business_private for each row execute function private.set_updated_at();

create trigger log_change after insert or update or delete on public.businesses for each row execute function private.log_change();
create trigger log_change after insert or update or delete on public.locations for each row execute function private.log_change();
create trigger log_change after insert or update or delete on public.deals for each row execute function private.log_change();

create function private.fill_subcategory_category() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.category_id := (select s.category_id from public.subcategories s where s.id = new.subcategory_id);
  return new;
end $$;
create trigger fill_category before insert or update on public.business_subcategories
for each row execute function private.fill_subcategory_category();

create function private.fill_deal_business() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.business_id := (select d.business_id from public.deals d where d.id = new.deal_id);
  return new;
end $$;
create trigger fill_business before insert or update on public.deal_locations
for each row execute function private.fill_deal_business();
