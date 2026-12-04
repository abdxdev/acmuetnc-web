import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

let cachedBrowserClient: SupabaseClient<Database> | null = null;

/**
 * Browser-safe Supabase client using only public env vars
 * (NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).
 * Never uses secret or service_role keys.
 */
export function getSupabaseBrowserClient(): SupabaseClient<Database> | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const publishableKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    ""
  ).trim();

  if (!url || !publishableKey) {
    return null;
  }

  if (!cachedBrowserClient) {
    cachedBrowserClient = createClient<Database>(url, publishableKey);
  }

  return cachedBrowserClient;
}
