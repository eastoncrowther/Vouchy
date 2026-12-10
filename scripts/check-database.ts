/**
 * Checks access rules, search and redemption limits against a real Supabase project.
 * Development only: it creates temporary users and deals, then removes them.
 *
 * Needs SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY in the environment.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const randomUUID = () => crypto.randomUUID();

function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

const url = required('SUPABASE_URL', process.env.SUPABASE_URL);
const publishableKey = required('SUPABASE_PUBLISHABLE_KEY', process.env.SUPABASE_PUBLISHABLE_KEY);
const secretKey = required('SUPABASE_SECRET_KEY', process.env.SUPABASE_SECRET_KEY);
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, secretKey, options);
const visitor = createClient(url, publishableKey, options);

const SUMMERLIN = { p_latitude: 36.15, p_longitude: -115.333 };
const HENDERSON = { p_latitude: 36.0395, p_longitude: -114.9817 };
/** A business that exists only in supabase/seed.sql. */
const SEED_BUSINESS = 'Brickember Pizza Co.';

let failures = 0;
function check(name: string, passed: boolean, detail?: unknown) {
  if (!passed) failures += 1;
  console.log(`${passed ? '✓' : '✗'} ${name}${passed ? '' : ` ${JSON.stringify(detail)}`}`);
}

/** For setup steps, which must succeed for the checks to mean anything. */
async function must<R extends { data: unknown; error: { message: string } | null }>(
  request: PromiseLike<R>,
): Promise<NonNullable<R['data']>> {
  const { data, error } = await request;
  if (error) throw new Error(error.message);
  return data as NonNullable<R['data']>;
}

interface TestUser {
  id: string;
  client: SupabaseClient;
}

async function createUser(users: TestUser[]): Promise<TestUser> {
  const email = `check-${randomUUID()}@example.com`;
  const password = randomUUID();
  const { user } = await must(
    admin.auth.admin.createUser({ email, password, email_confirm: true }),
  );
  if (!user) throw new Error('User was not created');
  const client = createClient(url, publishableKey, options);
  const created = { id: user.id, client };
  users.push(created);
  await must(client.auth.signInWithPassword({ email, password }));
  return created;
}

/** True when a write was refused or changed nothing. */
function refused(result: { data: unknown; error: unknown }): boolean {
  return result.error !== null || (Array.isArray(result.data) && result.data.length === 0);
}

async function checkSearch() {
  console.log('\nSearch');
  const near = await must(visitor.rpc('search_deals', SUMMERLIN));
  const rows = near as {
    deal_id: string;
    business_name: string;
    location_name: string;
    distance_miles: number;
  }[];
  check('visitors can browse', rows.length > 0);
  check(
    'nearest first',
    rows.every((row, i) => i === 0 || rows[i - 1]!.distance_miles <= row.distance_miles),
  );
  const shop = rows.filter((row) => row.business_name === SEED_BUSINESS);
  check(
    'deals at two locations appear once each, at the closest one',
    shop.length > 0 &&
      new Set(shop.map((row) => row.deal_id)).size === shop.length &&
      shop.every((row) => row.location_name === 'Summerlin'),
    shop.map((row) => [row.deal_id, row.location_name]),
  );
  const far = (await must(visitor.rpc('search_deals', HENDERSON))) as typeof rows;
  check('order changes with position', far[0]?.location_name === 'Henderson', far[0]);
}

async function checkVisitor(dealId: string, draftId: string) {
  console.log('\nVisitors');
  const draft = await must(visitor.from('deals').select('id').eq('id', draftId));
  check('cannot see drafts', draft.length === 0);
  for (const table of ['business_private', 'staff', 'change_log', 'memberships', 'redemptions']) {
    check(`cannot read ${table}`, refused(await visitor.from(table).select('*')));
  }
  const edit = await visitor.from('deals').update({ title: 'x' }).eq('id', dealId).select();
  check('cannot edit deals', refused(edit), edit);
  const redeem = await visitor.rpc('redeem_deal', {
    p_deal_id: dealId,
    p_location_id: randomUUID(),
    p_request_id: randomUUID(),
  });
  check('cannot redeem', redeem.error !== null);
}

async function checkMembers(a: TestUser, b: TestUser, dealId: string, locationId: string) {
  console.log('\nMembers');
  const redeem = (user: TestUser, requestId: string = randomUUID()) =>
    user.client.rpc('redeem_deal', {
      p_deal_id: dealId,
      p_location_id: locationId,
      p_request_id: requestId,
    });

  const self = { user_id: a.id, plan: 'complimentary', status: 'active' };
  check(
    'cannot give themselves a membership',
    refused(await a.client.from('memberships').insert(self).select()),
  );
  check(
    'cannot make themselves staff',
    refused(await a.client.from('staff').insert({ user_id: a.id, role: 'admin' }).select()),
  );
  const unpaid = await redeem(a);
  check(
    'cannot redeem without a membership',
    unpaid.error?.message === 'membership_required',
    unpaid,
  );

  await must(
    admin
      .from('memberships')
      .insert([self, { ...self, user_id: b.id }])
      .select(),
  );
  const attempts = await Promise.all(Array.from({ length: 5 }, () => redeem(a)));
  const accepted = attempts.filter((attempt) => !attempt.error);
  check(
    'five simultaneous redemptions produce exactly one',
    accepted.length === 1 &&
      attempts.every(({ error }) => !error || error.message === 'limit_reached'),
    attempts.map(({ error }) => error?.message ?? 'accepted'),
  );

  const requestId = randomUUID();
  const first = (await must(redeem(b, requestId))) as { redemption_id: string }[];
  const retry = (await must(redeem(b, requestId))) as { redemption_id: string }[];
  check(
    'retrying returns the same redemption',
    first[0]?.redemption_id === retry[0]?.redemption_id,
  );

  await must(a.client.from('saved_deals').insert({ deal_id: dealId }).select());
  for (const table of ['saved_deals', 'memberships', 'redemptions']) {
    const rows = (await must(b.client.from(table).select('user_id'))) as { user_id: string }[];
    check(
      `cannot see another member's ${table}`,
      rows.every((row) => row.user_id === b.id),
    );
  }
}

async function main() {
  const seeded = await must(
    admin.from('businesses').select('id, locations (id, name)').eq('name', SEED_BUSINESS),
  );
  const business = seeded[0];
  const location = business?.locations.find(({ name }) => name === 'Summerlin');
  if (!business || !location) {
    throw new Error('Sample data not found. This script only runs against a development project.');
  }

  const users: TestUser[] = [];
  const dealIds: string[] = [];
  try {
    const base = { business_id: business.id, kind: 'free', limit_period: 'month' };
    const created = await must(
      admin
        .from('deals')
        .insert([
          { ...base, title: 'Check: live', status: 'active' },
          { ...base, title: 'Check: draft', status: 'draft' },
        ])
        .select('id, status'),
    );
    dealIds.push(...created.map(({ id }) => id as string));
    const live = created.find(({ status }) => status === 'active')!.id as string;
    const draft = created.find(({ status }) => status === 'draft')!.id as string;

    await checkSearch();
    await checkVisitor(live, draft);
    await checkMembers(await createUser(users), await createUser(users), live, location.id);
  } finally {
    for (const table of ['redemptions', 'saved_deals']) {
      await must(admin.from(table).delete().in('deal_id', dealIds).select());
    }
    await must(admin.from('deals').delete().in('id', dealIds).select());
    for (const { id } of users) await must(admin.auth.admin.deleteUser(id));
  }

  console.log(failures === 0 ? '\nAll checks passed.' : `\n${failures} failed.`);
  process.exitCode = failures === 0 ? 0 : 1;
}

void main();
