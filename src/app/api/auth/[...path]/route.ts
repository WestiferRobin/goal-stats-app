import { browserSessionCookies, sessionCookie, trustedMutation } from "@/lib/api/gateway-security";
import { isIP } from "node:net";
import { request as backendRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/error";

export const dynamic = "force-dynamic";

const routes: Record<string, string[]> = {
  register: ["POST"],
  login: ["POST"],
  logout: ["POST"],
  me: ["GET"],
};

function isLocalBackend(base: URL) {
  const host = base.hostname.toLowerCase().replace(/\.$/, "");

  return (
    host === "localhost" ||
    host === "[::1]" ||
    /^127\.\d+\.\d+\.\d+$/.test(host)
  );
}

function isLocalDevelopmentBackend(base: URL) {
  if (
    process.env.VERCEL === "1" ||
    process.env.NODE_ENV === "production"
  ) {
    return false;
  }

  return (
    isLocalBackend(base) ||
    (
      process.env.NODE_ENV === "development" &&
      process.env.GOALSTATS_LOCAL_DOCKER === "1" &&
      base.origin === "http://host.docker.internal:5100"
    )
  );
}

function validateDestination(base: URL) {
  if (
    !/^https?:$/.test(base.protocol) ||
    base.username ||
    base.password ||
    base.search ||
    base.hash ||
    base.pathname !== "/"
  ) {
    throw new Error();
  }

  if (isLocalDevelopmentBackend(base)) return;

  const host = base.hostname.toLowerCase().replace(/\.$/, "");

  if (
    base.protocol !== "https:" ||
    isLocalBackend(base) ||
    isIP(host.replace(/^\[|\]$/g, "")) ||
    !host.includes(".") ||
    /(?:^|\.)(?:localhost|local|internal)$/.test(host)
  ) {
    throw new Error();
  }
}

const titles: Record<number, string> = {
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  405: "Method Not Allowed",
  409: "Conflict",
  413: "Content Too Large",
  415: "Unsupported Media Type",
  429: "Too Many Requests",
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Unavailable",
  504: "Gateway Timeout",
};

function problem(status: number, detail: string) {
  return Response.json(
    {
      type: "about:blank",
      title: titles[status] ?? "Request failed",
      status,
      detail,
    },
    {
      status,
      headers: {
        "Content-Type": "application/problem+json",
        "Cache-Control": "no-store",
      },
    }
  );
}

async function forward(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const segments = (await context.params).path;

  if (segments.length !== 1) {
    return problem(404, "Unknown authentication endpoint.");
  }

  const path = segments[0];

  if (!Object.hasOwn(routes, path)) {
    return problem(404, "Unknown authentication endpoint.");
  }

  if (!routes[path].includes(request.method)) {
    return problem(405, "Method not allowed.");
  }

  if (new URL(request.url).search) {
    return problem(400, "Query parameters are not supported.");
  }

  let base: URL;

  try {
    base = new URL(process.env.FOOTBALL_API_BASE_URL ?? "");
    validateDestination(base);
  } catch {
    return problem(503, "Authentication service is not configured.");
  }

  const upstreamHeaders: Record<string, string> = {};

  if (
    request.method === "POST" &&
    !isLocalDevelopmentBackend(base)
  ) {
    const token = process.env.SERVICE_API_TOKEN;

    if (
      !token ||
      token.length < 32 ||
      /[^\x21-\x7e]/.test(token)
    ) {
      return problem(503, "Authentication service is not configured.");
    }

    upstreamHeaders.Authorization = `Bearer ${token}`;
  }

  const cookie = sessionCookie(request);
  if (cookie) upstreamHeaders.Cookie = cookie;

  let body: unknown;

  if (request.method === "POST") {
    if (!trustedMutation(request)) {
      const response = problem(403, "Cross-origin or unverified requests are not allowed.");
      // Temporary incident diagnostic: booleans only, no request or secret values.
      if (path === "register" && process.env.VERCEL === "1") {
        try {
          const configured = process.env.GOALSTATS_APP_ORIGIN;
          const expected = new URL(configured ?? request.url);
          response.headers.set("X-GoalStats-Origin-Check", JSON.stringify({
            configured: Boolean(configured),
            valid: !configured || (expected.origin === configured && /^https?:$/.test(expected.protocol)),
            origin: request.headers.get("origin") === expected.origin,
            csrf: request.headers.get("X-GoalStats-CSRF") === "1",
            crossSite: request.headers.get("sec-fetch-site") === "cross-site",
            forwarded: request.headers.has("forwarded"),
            host: request.headers.get("host") === expected.host,
            forwardedHost: !request.headers.has("x-forwarded-host") || request.headers.get("x-forwarded-host") === expected.host,
            forwardedProto: !request.headers.has("x-forwarded-proto") || request.headers.get("x-forwarded-proto") === expected.protocol.slice(0, -1),
          }));
        } catch { response.headers.set("X-GoalStats-Origin-Check", "invalid-origin"); }
      }
      return response;
    }
    upstreamHeaders["X-GoalStats-CSRF"] = "1";

    const raw = await request.text();

    if (raw.length > 8192) {
      return problem(413, "Request is too large.");
    }

    if (path === "logout") {
      if (raw.length) {
        return problem(400, "Logout does not require a request body.");
      }
    } else {
      if (
        request.headers
          .get("content-type")
          ?.split(";")[0]
          .trim()
          .toLowerCase() !== "application/json"
      ) {
        return problem(415, "Send a JSON object.");
      }

      try {
        body = JSON.parse(raw);

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          throw new Error();
        }
      } catch {
        return problem(400, "Send a valid JSON object.");
      }
    }
  }

  const url =
    `${base.toString().replace(/\/$/, "")}/api/v1/auth/${path}`;

  try {
    const response = await backendRequest(url, {
      method: request.method as "GET" | "POST",
      body,
      headers: upstreamHeaders,
      signal: request.signal,
      timeoutMs: 30_000,
    });

    const headers = new Headers({
      "Cache-Control": "no-store",
    });

    // Forward only authentication cookies and adjust their path
    // to match the frontend proxy.
    if (path === "login" || path === "logout") {
      for (const cookie of browserSessionCookies(response.setCookies ?? [])) {
        headers.append("Set-Cookie", cookie);
      }
    }

    return Response.json(response.data, {
      status: response.status,
      headers,
    });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;

    if (error.kind === "http") {
      const status = error.status ?? 502;

      if (status === 400) {
        return problem(400, "Check your email and password.");
      }

      if (status === 401) {
        return problem(
          401,
          path === "login"
            ? "Invalid email or password."
            : "Authentication is required."
        );
      }

      if (status === 409) {
        return problem(409, "Unable to register with these details.");
      }

      if (status === 403) {
        return problem(403, "This request is not permitted.");
      }

      if (status === 429) {
        return problem(429, "Too many requests. Please try again later.");
      }

      if ([404, 405, 413, 415].includes(status)) {
        return problem(status, "The authentication request is not supported.");
      }

      if (status >= 500 && status <= 599) {
        return problem(status, "Authentication service could not complete the request.");
      }
    }

    if (error.kind === "timeout") {
      return problem(504, "Authentication service timed out.");
    }

    return problem(502, "Authentication service is unavailable.");
  }
}

export const GET = forward;
export const POST = forward;