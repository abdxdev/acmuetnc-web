import { NextResponse, type NextRequest } from "next/server";
import {
  GAMATHON_ORIGIN,
  MAIN_ORIGIN,
  isGamathonHost,
  isMainProductionHost,
  toGamathonSubdomainPath,
} from "@/lib/domains";

const MAIN_SITE_PREFIXES = [
  "/events",
  "/hierarchy",
  "/gallery",
  "/logo",
  "/join",
  "/contact",
  "/admin",
];

function isMainSiteRoute(pathname: string): boolean {
  return MAIN_SITE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function proxy(request: NextRequest) {
  const host =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    "";
  const { pathname, search } = request.nextUrl;

  // 1. Requests on gamathon.acmuetnc.tech (or gamathon.localhost for local testing)
  if (isGamathonHost(host)) {
    const isLocal = host.toLowerCase().startsWith("gamathon.localhost");
    const port = host.includes(":") ? `:${host.split(":")[1]}` : "";
    const mainOrigin = isLocal ? `http://localhost${port}` : MAIN_ORIGIN;

    // Redirect main-chapter routes back to acmuetnc.tech
    if (isMainSiteRoute(pathname)) {
      return NextResponse.redirect(`${mainOrigin}${pathname}${search}`, 308);
    }

    // Redirect /gamathon or /gamathon/:slug to the clean subdomain root / or /:slug
    if (pathname === "/gamathon" || pathname.startsWith("/gamathon/")) {
      const cleanPath = toGamathonSubdomainPath(pathname);
      const url = request.nextUrl.clone();
      url.pathname = cleanPath;
      return NextResponse.redirect(url, 308);
    }

    // Rewrite / -> /gamathon and /:slug -> /gamathon/:slug internally
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = pathname === "/" ? "/gamathon" : `/gamathon${pathname}`;
    return NextResponse.rewrite(rewriteUrl);
  }

  // 2. Requests on acmuetnc.tech (or www.acmuetnc.tech): redirect /gamathon* -> gamathon.acmuetnc.tech
  if (isMainProductionHost(host)) {
    if (pathname === "/gamathon" || pathname.startsWith("/gamathon/")) {
      const cleanPath = toGamathonSubdomainPath(pathname);
      return NextResponse.redirect(`${GAMATHON_ORIGIN}${cleanPath}${search}`, 308);
    }
  }

  // 3. Localhost & Vercel preview URLs pass through untouched
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Skip API routes, Next.js internals, OG/Twitter image routes, and static files with extensions
    "/((?!api/|_next/static|_next/image|.*opengraph-image|.*twitter-image|.*\\..*).*)",
  ],
};
