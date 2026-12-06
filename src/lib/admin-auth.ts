import { getSupabaseAdmin } from "@/lib/supabase/admin";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
}

export type AdminAuthResult =
  | { ok: true; user: AuthenticatedAdmin }
  | { ok: false; status: number; error: string };

function getAllowedAdminEmails(): Set<string> | null {
  const raw = (process.env.ADMIN_ALLOWED_EMAILS ?? "").trim();
  if (!raw) return null;
  const emails = raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return emails.length > 0 ? new Set(emails) : null;
}

/**
 * Verifies the Bearer JWT issued by Supabase Auth against Supabase's Auth API
 * (`auth.getUser(token)`). Never trusts unverified client-supplied identities.
 */
export async function verifyAdminRequest(
  request: Request
): Promise<AdminAuthResult> {
  const authHeader = request.headers.get("authorization") ?? "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();

  if (!token) {
    return {
      ok: false,
      status: 401,
      error: "Authentication required. Please sign in to the admin dashboard.",
    };
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return {
      ok: false,
      status: 503,
      error:
        "Supabase server credentials (SUPABASE_SECRET_KEY) are not configured.",
    };
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) {
    return {
      ok: false,
      status: 401,
      error: "Session expired or invalid. Please sign in again.",
    };
  }

  const email = (data.user.email ?? "").trim().toLowerCase();
  const allowed = getAllowedAdminEmails();
  if (allowed && (!email || !allowed.has(email))) {
    return {
      ok: false,
      status: 403,
      error: "This account is not authorized to access the admin dashboard.",
    };
  }

  return {
    ok: true,
    user: {
      id: data.user.id,
      email: data.user.email ?? data.user.id,
    },
  };
}
