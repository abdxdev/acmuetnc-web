import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

export const PAYMENT_PROOFS_BUCKET = "payment-proofs";
export const GAMATHON_ASSETS_BUCKET = "gamathon-assets";

let cachedAdminClient: SupabaseClient<Database> | null = null;
let cachedConfigSignature: string | null = null;

function getSupabaseServerConfig(): { url: string; secretKey: string } | null {
  const url = (
    process.env.SUPABASE_URL ??
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    ""
  ).trim();

  // Prefer modern sb_secret_... key; fall back to legacy SUPABASE_SERVICE_ROLE_KEY
  const secretKey = (
    process.env.SUPABASE_SECRET_KEY ??
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    ""
  ).trim();

  if (!url || !secretKey) {
    return null;
  }

  return { url, secretKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseServerConfig() !== null;
}

/**
 * Server-only Supabase client authenticated with SUPABASE_SECRET_KEY (service_role).
 * NEVER import this module from a Client Component.
 */
export function getSupabaseAdmin(): SupabaseClient<Database> | null {
  const config = getSupabaseServerConfig();
  if (!config) return null;

  const signature = `${config.url}::${config.secretKey.slice(0, 12)}`;
  if (cachedAdminClient && cachedConfigSignature === signature) {
    return cachedAdminClient;
  }

  cachedAdminClient = createClient<Database>(config.url, config.secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  cachedConfigSignature = signature;

  return cachedAdminClient;
}
