import crypto from "node:crypto";
import { MAIN_ORIGIN } from "@/lib/domains";
import type { ReviewDecision } from "@/lib/registration-store";

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days

interface TokenPayload {
  p: string; // pass code
  a: ReviewDecision;
  e: number; // expiry, unix seconds
}

function getSecret(): string | null {
  const secret = (process.env.SUPABASE_SECRET_KEY ?? "").trim();
  return secret || null;
}

function sign(body: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(body).digest("base64url");
}

/** Signed, expiring token that authorises one verify/decline action. */
export function createReviewToken(
  passCode: string,
  action: ReviewDecision
): string | null {
  const secret = getSecret();
  if (!secret) return null;

  const payload: TokenPayload = {
    p: passCode,
    a: action,
    e: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body, secret)}`;
}

export type TokenCheck =
  | { ok: true; passCode: string; action: ReviewDecision }
  | { ok: false; reason: "invalid" | "expired" };

export function verifyReviewToken(token: string | null | undefined): TokenCheck {
  const secret = getSecret();
  if (!secret || !token) return { ok: false, reason: "invalid" };

  const [body, signature, ...rest] = token.split(".");
  if (!body || !signature || rest.length > 0) {
    return { ok: false, reason: "invalid" };
  }

  const expected = sign(body, secret);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, reason: "invalid" };
  }

  try {
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as TokenPayload;

    if (
      typeof payload.p !== "string" ||
      (payload.a !== "verify" && payload.a !== "decline") ||
      typeof payload.e !== "number"
    ) {
      return { ok: false, reason: "invalid" };
    }
    if (payload.e < Math.floor(Date.now() / 1000)) {
      return { ok: false, reason: "expired" };
    }
    return { ok: true, passCode: payload.p, action: payload.a };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}

/**
 * Public origin used for links inside emails (review buttons, logo image).
 * Set SITE_URL to override; otherwise production uses the main domain and
 * local/preview use the origin of the current request.
 */
export function getSiteOrigin(requestUrl?: string): string {
  const configured = process.env.SITE_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;

  if (process.env.NODE_ENV === "production") return MAIN_ORIGIN;

  if (requestUrl) {
    try {
      return new URL(requestUrl).origin;
    } catch {
      /* fall through */
    }
  }
  return MAIN_ORIGIN;
}

export function buildReviewUrl(origin: string, token: string): string {
  return `${origin}/api/registrations/review?t=${encodeURIComponent(token)}`;
}
