-- People who sign in: profiles, memberships, saved deals and redemptions.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  created_at timestamptz not null default now()
);

create function private.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;
create trigger create_profile after insert on auth.users for each row execute function private.create_profile();

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan text not null check (plan in ('monthly', 'yearly', 'complimentary')),
  status text not null check (status in ('active', 'past_due', 'canceled', 'expired')),
  current_period_start timestamptz not null default now(),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  provider text not null default 'manual',
  provider_subscription_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_subscription_id),
  -- Only free memberships may run without an end date.
  check (plan = 'complimentary' or current_period_end is not null)
);
comment on table public.memberships is 'Written by the payment system or the dashboard, never by the app.';
create index memberships_user_id_idx on public.memberships (user_id);
create trigger set_updated_at before update on public.memberships for each row execute function private.set_updated_at();

create table public.saved_deals (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  deal_id uuid not null references public.deals (id),
  created_at timestamptz not null default now(),
  primary key (user_id, deal_id)
);

create table public.redemptions (
  id uuid primary key default gen_random_uuid(),
  -- Emptied when an account is deleted, so businesses keep accurate, anonymous counts.
  user_id uuid references auth.users (id) on delete set null,
  deal_id uuid not null,
  location_id uuid not null,
  business_id uuid not null,
  request_id uuid not null,
  confirmation_code text not null,
  redeemed_at timestamptz not null default now(),
  local_date date not null,
  deal_title text not null,
  deal_kind text not null,
  percent_off integer,
  amount_off_cents integer,
  unique (user_id, request_id),
  foreign key (deal_id, business_id) references public.deals (id, business_id),
  foreign key (location_id, business_id) references public.locations (id, business_id)
);
comment on column public.redemptions.request_id is 'Chosen by the app for each tap, so a retry never counts twice.';
comment on column public.redemptions.local_date is 'Date at the business when redeemed. Limits are counted with it.';
comment on column public.redemptions.deal_title is 'Copied at redemption, so later edits to the deal do not change history.';
create index redemptions_limit_idx on public.redemptions (user_id, deal_id, local_date);
create index redemptions_business_idx on public.redemptions (business_id, redeemed_at);
