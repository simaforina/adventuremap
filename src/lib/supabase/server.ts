import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./types.database";

/** Server-side client for Route Handlers / RSC when env is set. */
export function createSupabaseServerClient(): SupabaseClient<Database> | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
