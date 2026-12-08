# Frontend deployment

## Local Docker execution

Run `make setup` then `make deploy` from the frontend root with Docker running. This builds and starts only the local frontend, not a cloud deployment or backend. Stop native Next.js first if it uses the same port. Compose supplies `http://host.docker.internal:5100`; start the backend separately. `make stop` removes only owned frontend containers/network and preserves volumes. Source/public mounts are read-only; caches persist. Distribution `assets/` is excluded from Docker contexts. See [development](development.md) for prerequisites and private local configuration.

## Hosted deployment

Use the existing Next.js application without Docker: framework **Next.js**, root
**.**, Node.js **24.x**, install **npm ci**, build **npm run build**, framework-default
output directory. Deploy the reviewed committed integration branch; finish the
existing Git reconciliation separately before deploying. No deployment is implied here.

Configure these server-only values in the approved Vercel environment scope:

```dotenv
FOOTBALL_API_BASE_URL=https://goal-stats-service.onrender.com
SERVICE_API_TOKEN=<private matching Render credential>
GOALSTATS_APP_ORIGIN=https://goal-stats-app.vercel.app
```

The browser calls `/api/football/*`; the route handler reads the origin at request
time and forwards to Render `/api/v1/*`. It does not automatically discover Render.
Use the bare origin without `/api/v1`. The token must contain at least 32 printable
ASCII characters without whitespace; it is never trimmed. The server injects it
only for approved POST/PATCH operations, ignoring browser Authorization. Missing or
malformed required credentials fail with sanitized 503 before forwarding. Public
GETs need no credential. Upstream 401, 403 and 429 retain safe status messages.

Local Next.js targeting Render also requires this token for protected requests.
Outside Vercel and NODE_ENV=production, explicit loopback Flask origins (localhost,
127.x.x.x or ::1) may use HTTP and omit the token. With NODE_ENV=development,
the exact Docker origin `http://host.docker.internal:5100` also needs no token.
Vercel and production reject both local destinations. All other destinations require
HTTPS and a public DNS hostname; IP literals, single-label names, and .localhost,
.local or .internal names are rejected. Production builds/servers require the cloud
policy even when run locally. No fallback origin is selected. DNS resolution itself
is delegated to fetch; configured DNS and deployment environment remain trusted.

Preview deployments require an approved backend and explicitly scoped variables;
do not give untrusted previews the production credential. Never use NEXT_PUBLIC_,
React props, browser storage, URLs or logs for the token. Changes to Vercel variables
require a new deployment. Validate actual function duration against the proxy's
30-second upstream timeout and Render cold-start behavior before deployment.

Public catalog exploration, hypothetical previews, tournament simulation and backtesting
do not require an end-user account. Saved scenarios and predictions require a valid
session; Flask derives ownership from that session and hides other users’ and legacy
ownerless records. The service token identifies Next.js, never the visitor.
Credential attempts use PostgreSQL-backed limits across workers. Because the backend
uses its connection address, a shared gateway can share an IP budget; validate expected
traffic before release. Existing body limits and validation remain (body limits are
checked after reading, not a streaming byte cap). General saved-write abuse quotas
are not implemented by these credential limits.

## Authentication gateway origin and cookies

Both gateways require `X-GoalStats-CSRF: 1` and an exact `Origin` on mutations.
Browser clients supply the custom header; the gateway validates it before adding
it to the upstream request. Browser Origin and forwarding headers are not relayed
to Flask. Only `goalstats_session` is forwarded, and only auth/private-record
routes receive that cookie. `SERVICE_API_TOKEN` remains a server environment value;
never expose it through a `NEXT_PUBLIC_*` variable or browser request.

In production, the default trusted origin is the Next request URL origin. When a reverse proxy
presents an internal URL to Next, set server environment `GOALSTATS_APP_ORIGIN`
to the exact public origin, such as `https://goalstats.example.com` (no trailing
slash or path). `X-Forwarded-Host` and `X-Forwarded-Proto`, when present, must each
match it exactly; comma-separated values are rejected. Vercel adds RFC `Forwarded`
to requests. With `VERCEL=1` and an explicit HTTPS `GOALSTATS_APP_ORIGIN`, the gateway
accepts one well-formed hop only when its host and protocol, `Host`,
`X-Forwarded-Host`, and `X-Forwarded-Proto` all agree with the configured origin.
Duplicate parameters, multiple hops, missing host/protocol and conflicting assertions
are rejected. Extension fields are opaque metadata, never a source of trust.
Other runtimes continue to reject RFC `Forwarded`. Configure
the edge to replace forwarding headers rather than accepting browser-supplied values.
Unrelated forwarding headers and browser cookies are never forwarded upstream.

### Registration blocker deployment checks

For `goal-stats-app.vercel.app`, verify the three server variables above in Vercel's
**Production** scope. The origin must have no trailing slash, whitespace, quotes or
path. Compare the service credential privately with Render; never put it in logs.
Deploy the frontend commit containing the matching-Forwarded validation after
saving the environment configuration. Redeploying the older blanket-rejection code
does not address Vercel's `Forwarded` header. No backend migration is part of this fix.

Check Render `/health` and `/ready` before the frontend release. The current backend's
readiness implementation verifies its packaged Alembic head and queries the required
models, including users, sessions and authentication attempts. A public `Healthy`
response does not independently identify the deployed backend commit or database
revision; confirm those in Render if a backend release is also required. Do not
reset data or stamp migrations to bypass a readiness failure.

After deployment, register one dedicated test account through the production form,
log in, reload and open a second tab, read the protected workspaces, then log out.
Verify the session cookie is HttpOnly, Secure, SameSite=Lax and scoped to `/api`;
verify `/api/auth/me` and protected reads return 401 after logout. Also verify missing
CSRF and a foreign Origin still return 403. Keep credentials and cookie values out
of evidence. A successful local build or gateway test does not certify these live flows.

The backend `/api/v1` session path maps to frontend `/api`, preserving HttpOnly,
SameSite and Secure attributes. Its old `/api/v1/auth` deletion maps separately to
`/api/auth`, so it cannot erase the new session. Logout expires both paths.
Initial public previews remain unauthenticated; protected interactions require a session
under the [approved access policy](access-policy.md). Operation and saved-record authorization belongs to the
backend session owner, independently of the service token. Local full-stack certification passed on December 7, 2026. Focused production authentication, session persistence, saved-record persistence and logout passed on December 7, 2026. Exact Render revision, production migration identity and backup/restore evidence remain unverified; see [release notes](release.md).

Development-only loopback compatibility is described in [development](development.md#local-account-forms-and-loopback-names). It requires matching browser Origin and Host on the listener port; it is disabled for production and Vercel. It does not grant cross-origin browser access.
