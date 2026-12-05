export const MAIN_DOMAIN = "acmuetnc.tech";
export const GAMATHON_DOMAIN = "gamathon.acmuetnc.tech";

export const MAIN_ORIGIN = `https://${MAIN_DOMAIN}`;
export const GAMATHON_ORIGIN = `https://${GAMATHON_DOMAIN}`;

function stripPort(host: string): string {
  return host.toLowerCase().split(":")[0] ?? "";
}

export function isGamathonHost(host: string): boolean {
  const hostname = stripPort(host);
  return hostname === GAMATHON_DOMAIN || hostname === "gamathon.localhost";
}

export function isMainProductionHost(host: string): boolean {
  const hostname = stripPort(host);
  return hostname === MAIN_DOMAIN || hostname === `www.${MAIN_DOMAIN}`;
}

/**
 * Strips the leading `/gamathon` prefix when mapping to the `gamathon.acmuetnc.tech` root.
 * Example: `/gamathon` -> `/`, `/gamathon/tekken-7` -> `/tekken-7`.
 */
export function toGamathonSubdomainPath(pathname: string): string {
  if (pathname === "/gamathon" || pathname === "/gamathon/") {
    return "/";
  }
  if (pathname.startsWith("/gamathon/")) {
    return pathname.slice("/gamathon".length) || "/";
  }
  return pathname.startsWith("/") ? pathname : `/${pathname}`;
}

/**
 * Resolves a shareable absolute URL for a given internal path.
 * On `acmuetnc.tech` or `gamathon.acmuetnc.tech`, Gamathon routes resolve to
 * `https://gamathon.acmuetnc.tech/...` and main routes to `https://acmuetnc.tech/...`.
 * On localhost / preview deployments, keeps the current origin as-is.
 */
export function resolveShareUrl(path: string, currentOrigin: string, currentHost: string): string {
  const isGamathonPath = path === "/gamathon" || path.startsWith("/gamathon/") || path.startsWith("/gamathon#") || path.startsWith("/gamathon?");

  if (isGamathonHost(currentHost) || isMainProductionHost(currentHost)) {
    const isLocalSubdomain = stripPort(currentHost) === "gamathon.localhost";
    if (isLocalSubdomain) {
      const port = currentHost.includes(":") ? `:${currentHost.split(":")[1]}` : "";
      if (isGamathonPath) {
        return `http://gamathon.localhost${port}${toGamathonSubdomainPath(path)}`;
      }
      return `http://localhost${port}${path}`;
    }

    if (isGamathonPath) {
      return `${GAMATHON_ORIGIN}${toGamathonSubdomainPath(path)}`;
    }
    return `${MAIN_ORIGIN}${path}`;
  }

  return `${currentOrigin}${path}`;
}
