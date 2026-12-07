import "server-only";

export const SESSION_COOKIE = "goalstats_session";

/** Forward exactly one approved session, never analytics or other application cookies. */
export function sessionCookie(request: Request): string | undefined {
  const values = (request.headers.get("cookie") ?? "").split(";").map(value => value.trim())
    .filter(value => value.startsWith(`${SESSION_COOKIE}=`));
  // Ambiguous legacy cookies must not select an arbitrary account.
  return values.length === 1 && /^goalstats_session=[A-Za-z0-9_-]+$/.test(values[0]) ? values[0] : undefined;
}

/** Forwarded headers are assertions to validate, never a source of trust. */
export function trustedMutation(request: Request): boolean {
  try {
    const configured = process.env.GOALSTATS_APP_ORIGIN;
    let expected = new URL(configured ?? request.url);
    if (configured && (expected.origin !== configured || !/^https?:$/.test(expected.protocol))) return false;
    // Next dev normalizes request.url to localhost, even for the advertised
    // 127.0.0.1 listener. Accept only these two local names on the configured
    // listener port, and only when the actual Host and browser Origin agree.
    // Production and Vercel always retain the exact configured-origin policy.
    if (process.env.NODE_ENV === "development" && !process.env.VERCEL &&
        expected.protocol === "http:" && ["localhost", "127.0.0.1"].includes(expected.hostname)) {
      const browser = new URL(request.headers.get("origin") ?? "");
      if (browser.protocol !== "http:" || !["localhost", "127.0.0.1"].includes(browser.hostname) ||
          browser.port !== expected.port || request.headers.get("host") !== browser.host) return false;
      expected = browser;
    }
    if (request.headers.get("origin") !== expected.origin || request.headers.get("X-GoalStats-CSRF") !== "1") return false;
    if (request.headers.get("sec-fetch-site") === "cross-site") return false;
    if (request.headers.has("forwarded")) return false;
    const host = request.headers.get("x-forwarded-host");
    const proto = request.headers.get("x-forwarded-proto");
    if (host !== null && host !== expected.host) return false;
    if (proto !== null && proto !== expected.protocol.slice(0, -1)) return false;
    return true;
  } catch { return false; }
}

export function browserSessionCookies(cookies: string[]): string[] {
  const result: string[] = [];
  for (const cookie of cookies) {
    if (!cookie.startsWith(`${SESSION_COOKIE}=`)) continue;
    const path = /;\s*Path=([^;]*)/i.exec(cookie)?.[1];
    // The backend also expires its old narrow cookie. Keep that deletion narrow.
    if (path !== "/api/v1" && path !== "/api/v1/auth") continue;
    const attributes = cookie.replace(/;\s*Path=[^;]*/gi, "").replace(/;\s*Domain=[^;]*/gi, "");
    result.push(`${attributes}; Path=${path === "/api/v1" ? "/api" : "/api/auth"}`);
  }
  return result;
}
