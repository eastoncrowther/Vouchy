-- Who can see and change what. Both layers apply: grants allow an operation, policies pick the rows.

create function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()));
$$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()) and role = 'admin');
$$;

grant usage on schema private to anon, authenticated;
grant execute on function private.is_staff(), private.is_admin() to anon, authenticated;

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on table public.%I to service_role', t);
  end loop;
end $$;

-- Public reading ------------------------------------------------------------

grant select on
  public.areas, public.categories, public.subcategories, public.businesses,
  public.business_subcategories, public.locations, public.location_hours,
  public.deals, public.deal_locations
to anon, authenticated;

create policy "Anyone can read active areas" on public.areas
  for select to anon, authenticated using (is_active);
create policy "Anyone can read active categories" on public.categories
  for select to anon, authenticated using (is_active);
create policy "Anyone can read active subcategories" on public.subcategories
  for select to anon, authenticated using (is_active);
create policy "Anyone can read active businesses" on public.businesses
  for select to anon, authenticated using (status = 'active');

-- These look up the parent row, whose own policy decides whether it is visible.
create policy "Anyone can read types of visible businesses" on public.business_subcategories
  for select to anon, authenticated
  using (exists (select 1 from public.businesses b where b.id = business_id));
create policy "Anyone can read active locations of visible businesses" on public.locations
  for select to anon, authenticated
  using (
    is_active
    and exists (select 1 from public.businesses b where b.id = business_id)
    and exists (select 1 from public.areas a where a.id = area_id)
  );
create policy "Anyone can read hours of visible locations" on public.location_hours
  for select to anon, authenticated
  using (exists (select 1 from public.locations l where l.id = location_id));
create policy "Anyone can read live deals of visible businesses" on public.deals
  for select to anon, authenticated
  using (
    status = 'active'
    and starts_at <= now()
    and (expires_at is null or expires_at > now())
    and exists (select 1 from public.businesses b where b.id = business_id)
  );
create policy "Anyone can read locations of visible deals" on public.deal_locations
  for select to anon, authenticated
  using (exists (select 1 from public.deals d where d.id = deal_id));

-- Staff ---------------------------------------------------------------------
-- Businesses, locations and deals are retired with their status, so staff can't delete them.

grant insert, update on
  public.areas, public.categories, public.subcategories, public.businesses,
  public.locations, public.deals
to authenticated;
grant insert, update, delete on
  public.business_subcategories, public.location_hours, public.deal_locations
to authenticated;
grant select, insert, update on public.business_private to authenticated;
grant select, insert, update, delete on public.staff to authenticated;
grant select on public.change_log, public.memberships, public.redemptions to authenticated;

do $$
declare t text;
begin
  foreach t in array array[
    'areas', 'categories', 'subcategories', 'businesses', 'business_subcategories',
    'locations', 'location_hours', 'deals', 'deal_locations', 'business_private'
  ] loop
    execute format(
      'create policy "Staff can read and edit" on public.%I for all to authenticated
       using ((select private.is_staff())) with check ((select private.is_staff()))', t);
  end loop;
  foreach t in array array['change_log', 'memberships', 'redemptions'] loop
    execute format(
      'create policy "Staff can read" on public.%I for select to authenticated
       using ((select private.is_staff()))', t);
  end loop;
end $$;

create policy "Staff can read their own role" on public.staff
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Admins manage staff" on public.staff
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Members -------------------------------------------------------------------

grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
create policy "Members read their own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Members edit their own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

grant select, insert, delete on public.saved_deals to authenticated;
create policy "Members read their own saved deals" on public.saved_deals
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Members save deals for themselves" on public.saved_deals
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Members remove their own saved deals" on public.saved_deals
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "Members read their own memberships" on public.memberships
  for select to authenticated using (user_id = (select auth.uid()));

-- Redemptions are only ever added by public.redeem_deal.
create policy "Members read their own redemptions" on public.redemptions
  for select to authenticated using (user_id = (select auth.uid()));
