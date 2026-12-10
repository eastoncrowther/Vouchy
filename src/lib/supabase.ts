import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | undefined;

/**
 * Shared Supabase client, created on first use so sample-data mode needs no keys.
 * The publishable key is meant to ship in the app: database access rules protect the data.
 * Never put a secret key in an EXPO_PUBLIC_ variable.
 */
export function getSupabase(): SupabaseClient {
  if (client) return client;

  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error('Supabase is not configured. Copy .env.example to .env.local and fill it in.');
  }

  // There is no sign-in yet, so there is no session to store or refresh.
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}
