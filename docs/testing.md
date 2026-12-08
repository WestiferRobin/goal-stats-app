# Frontend testing

## Testing strategy

Tests protect football contracts, immutable snapshots and safe persistence across both repositories. Use unit/component tests for isolated behavior and owned integration tests for real services and databases.

Football contracts and immutable snapshots must remain compatible across both
repositories. Separate create/generate requests and lost responses can produce duplicate
writes if retries are automatic. Tests therefore cover pending markers, explicit
reconciliation, cancellation and stale responses as well as successful UI flows.
Real database integration is needed for transaction integrity; component mocks alone
cannot establish it. Responsive/keyboard checks protect header clearance and workspace
scrolling independently of API correctness.

## Test categories

### Vitest unit/domain/component/API

Validation, adapters, rendering and controller recovery. Mocked transport does not prove backend authorization.

### Static checks and production build

ESLint, Next type generation, TypeScript, bundling. A successful build is not deployment certification.

### Node/Python tooling checks

Version/configuration handling, suite selection and resource ownership. Fake command checks are distinct from actual Docker execution.

### Default browser suite

Home/Content/Demo navigation, responsive shell and keyboard behavior. Does not replace real football persistence tests.

### Owned normalized suite

Actual Next gateway, Flask and disposable databases; saved workflows and captures. No development/production data; cleanup must succeed.

### Manual visual acceptance

Browser-specific presentation such as the tab favicon. Not replaced by callback or DOM-only tests.

## Execution commands

Use the existing scripts with installed dependencies (Node.js 24 for host tests):

```sh
npm run lint
npm run typecheck
npm run test:unit
npm run build
npm run test:e2e
```

Playwright requires a running frontend. Set `APP_TEST_BASE_URL` to an owned temporary
server; `PLAYWRIGHT_CHANNEL=chrome` can use installed Chrome. Do not install packages
or change persistent infrastructure merely to run verification. `make test` remains
the normal Docker-backed contributor check; `make _e2e` owns its temporary frontend
images/resources. See the existing scripts before running infrastructure workflows.

### Suite selection

- Unset `APP_E2E_MODE`: Home, static Demo and Blog/Project Content acceptance tests.
- `APP_E2E_MODE=demo`: static Demo tests only.
- `football-live`, `live-home`, `live`, empty and unknown modes are rejected at configuration load with owned-runner guidance. Historical files remain inactive.
- `APP_E2E_MODE=normalized`: owned disposable Tasks 7/10 integration suite described below.

No suite may execute under the retired football-live selector.
Independent normalized certification must use an explicitly owned disposable Flask,
PostgreSQL and frontend stack. Never send automated writes to development data.

### Shared local lifecycle checks

`make test` also runs `node --test scripts/development/*.test.mjs`. These tests
use temporary configurations and fake command executables, never live Docker
teardown. Coverage includes configuration preservation, rejected overrides and
symlinks, occupied ports, setup without service startup, native child termination,
Docker deployment without host Node/npm, build-before-up ordering, startup failure,
and frontend-only shutdown without volume deletion.

`python3 scripts/test-local-compose.py` checks resolved Compose configuration
without starting services. It accepts the extra_hosts serialization used by both
Compose 2.22 and newer releases. Local Docker always targets the host gateway;
remote HTTPS configuration remains a native/hosted option.

Before integration approval, run these checks plus lint, TypeScript, unit/component
tests, and `npm run build` in production build mode. Verify native startup with
Node 24.x and Docker deployment separately, including actual Compose 2.22.0.
Use configured free ports and read-only backend requests for browser Teams checks.
Do not manage the backend, seed data, or modify shared databases from this suite.
The implementation transfer alone does not establish that these checks pass.

### Runtime versions

Use Node.js 24.22.3 and npm 11.19.1. Supported policy: Node >=24.22.3 <25 and npm >=11.19.1 <12. With nvm, run `nvm install` then `nvm use` in this repository; other version managers may select the same version. This selection is per project, so another project can keep Node 26. Docker uses the pinned official Node 24 Debian slim image; deploy/stop need no host Node. Verify the Vercel project runtime is aligned to Node 24 before deployment.

## Infrastructure and isolation

Run `make _e2e-normalized` (equivalently `python3 scripts/test-normalized.py`).
Requires Python 3 on the host, Docker with build/network access, and the sibling
`../goal-stats-service` checkout. The runner accepts the current branches and
records both HEADs and dirty-file lists; it never switches branches.
It builds the current backend runtime and a Python 3.12 Chromium runner.
The normalized runner uses the same immutable Node 24.22.3 image digest as the main
Dockerfile and asserts Node 24.22.3 and npm 11.19.1 before preparing its database.
No host Node or browser installation is used. Image dependency installation
occurs only inside the disposable image. Existing Home/Demo suites remain unchanged.

The runner creates a unique `goalstats-normalized-<UUID>` Docker network and labeled
containers. PostgreSQL uses tmpfs, no persistent volumes and **no published
host ports**. Flask and Next.js run on loopback inside the runner. The real Next.js
proxy forwards to Flask; no service-token bypass is added to production policy.
Next runs in development because the existing proxy permits local HTTP only in
that mode. A production build is checked separately before browser execution.
Setup warms the exercised routes so initial development compilation is outside
browser interaction assertions; no assertion timeout is increased.

No user-supplied database URL, backend URL, token, `.env.local`, Compose project or
base URL is accepted. The launcher injects `NORMALIZED_SESSION`, `APP_ENV=test`, a
unique `DATABASE_URL` and `FOOTBALL_API_BASE_URL` into its own runner.
The runner sets `APP_E2E_MODE=normalized` and `APP_TEST_BASE_URL=http://127.0.0.1:3000`.
Do not invoke this mode against a manually supplied server. Its configuration and
suite require an owned setup receipt. `PLAYWRIGHT_CHANNEL` is not needed; the image
installs the Chromium version associated with the locked Playwright dependency.

Setup verifies the database name/session and refuses any preexisting tables before
applying Alembic. It mounts only the approved checksum-pinned source directory
read-only, imports all nine editions with the backend importer, and asserts
44 teams, nine editions, 348 matches and 1,081 goals. It also checks three historical
summaries and five exact v2 previews. Synthetic scenario records support pagination:
49 real generated v2 records and one frozen v1 record with remapped catalog/scenario
identities (no changed model numbers), all in the disposable database.

Successful feature paths use the real API. Explicit Playwright response faults
exercise catalog empty/error/loading, delayed stale responses, an empty later
comparison page, rejected save and a response lost **after** real generation.
These fault-injection cases do not certify naturally occurring empty seeded data.
A separate case stops and restarts only the runner's Flask process to verify real
proxy outage recovery. Writes never target development or production data.

Each run first executes lint, typecheck, all frontend unit/component tests and a
production build, then the normalized browser suite with one worker and no retries.
The default Home/static Demo/Content tests run separately afterward.
Vitest also uses one worker to avoid CPU contention in Docker; timeouts are unchanged.
The suite covers Teams acceptance totals and pagination, Matches filters/pages,
v2 minute boundaries, preview non-persistence, save/reopen/PATCH preservation,
mixed histories, later-page emptiness, and failure/retry safeguards. It does not
perform human acceptance. It does execute tournament simulation and backtesting, including deterministic replay, supported bracket sizes, datasets and explicit research modes.

Artifacts remain under `artifacts/goalstats-normalized-<UUID>/`: repository baseline,
seed receipt, runtime/browser versions, check/service logs, Playwright JSON/HTML
reports, failure screenshots/traces and cleanup receipt. Open the HTML report with
`npx playwright show-report <artifact-directory>/playwright-report` using installed
dependencies. A setup failure means browser execution did not pass; inspect logs.
Never interpret test discovery, mocked component tests or a successful build as
successful real integration.

Cleanup verifies session labels before deleting only the recorded container IDs
and network; it never runs development Compose teardown or prunes Docker. Only
unique images built by that invocation are untagged. Existing volume names must
remain present. Interrupted runs retain logs; ownership failures stop cleanup and
report failure rather than deleting uncertain resources. SIGKILL/host failure may
leave resources: use the recorded IDs and labels to inspect them before cleanup.

## Coverage and limitations

Home tests verify the implemented hero, feature cards, navigation, calls to action,
responsive layout and absence of legacy requests/forms. LandingView is tested
directly as preserved inactive UI. Root composition is tested separately.
Informational pages `/about`, `/blog`, `/project` are implemented; the navigation
tests do not replace acceptance checks for their content.

Default navigation tests intercept only approved read-only catalog/scenario calls.
Demo tests verify the historical label, preserved presentation, disabled controls,
product navigation, no API calls, and CSP restrictions including without JavaScript.
They no longer mock successful retired prediction/snapshot operations.

Vitest includes all src tests. Restored Item/Action helpers/forms retain isolated
mocked tests; those do not prove compatibility with the current Flask API. Football
unit tests cover normalized mapping, validation, persistence state and failure paths.

`scripts/test-home.sh` is retired and exits nonzero before environment setup, Docker,
migrations or process startup. Its original script body, Compose file and live-home
suite remain historical references. Do not reenable the frozen Item/Action backend.
No skips, retries or timeout increases are used to hide incompatible expectations.

The current sticky-header browser assertions include full-width background coverage,
geometry, scrolling and measured clearance. The favicon has been manually accepted
in Chrome. Preserve those checks and assets. Error-boundary tests verify the recovery
callback, not an induced server-render recovery. The historical results and capture
summaries are retained in [testing.md](testing.md).

### Historical dependency baseline

Historical dependency-update baseline (not a current vulnerability scan): Next/eslint-config-next 16.4.6, React/React DOM 19.2.9, Vitest 4.1.12. Compatible lockfile refreshes patch sharp, source-map-js, Undici, Vite, Zod and brace-expansion. Seven moderate development-only audit entries remain in the TypeScript-ESLint/minimatch dependency chain; no production advisories were reported at that checkpoint. Do not force a minimatch major override or an ESLint major migration to suppress them. Recheck npm audit before release.

## Focused authentication integration

Run `PLAYWRIGHT_CHANNEL=chrome python3 scripts/test-auth.py` with the installed
Node/npm dependencies, Chrome, Docker and the sibling backend's `.venv`.
Omit the channel when the locked Playwright Chromium is installed. No packages
are installed by this runner. It is separate from final normalized certification.

The runner snapshots the current frontend into its own temporary directory,
uses a uniquely named/labeled PostgreSQL container with tmpfs storage and a
random loopback port, applies migrations to an empty owned database, and starts
owned Flask and Next child processes. It does not load a frontend private env file,
write backend application code, target development data, stop existing servers,
or delete preexisting containers/volumes/worktrees. Cleanup verifies container
ownership, stops only its child processes and checks existing volume preservation.
Logs, screenshots, traces and repository/cleanup receipts are retained in
`artifacts/auth-<UUID>/`. Temporary source/dependency copies are removed afterward.

Coverage includes real guest previews, registration/login/logout, refresh/session
cookies, expiration, User A/User B record isolation, ownerless scenarios and
predictions, rejected CSRF/forwarding, cross-tab private-state clearing and an
actual committed generation whose response is lost. That lost-response case
checks persistence, refresh recovery and no automatic mutation replay. Mobile
password controls and signed-in layouts are measured at 320–1440px. The runner
also performs a production build and the default Home/Content/Demo browser suite.
Unit tests separately cover forged headers, cookie allowlisting, stale responses,
sanitized status handling and recovery markers retained across service outages.

Static page browser tests permit only the new read-only `/api/auth/me` account
check in addition to their previous asset/network rules. Existing feature and
mutation restrictions remain. The normalized runner now creates a test account,
uses its session for seeded records and browser storage state, and supplies CSRF
headers on explicit test-client mutations. Full normalized execution is deferred;
fixture adaptation alone is not evidence that the complete suite passes. Obsolete
Redis startup/configuration and cache cleanup were removed to match the backend.

## Verification evidence

These are dated observations, not a certification of this checkout or a hosted deployment.
December 7, 2026 focused integration passed: 535 Vitest tests in 36 suites;
ESLint; Next type generation/TypeScript; production Turbopack build; five real
PostgreSQL/Flask/Next auth integration/browser cases; and 36 default
Home/Content/Demo browser cases. Additional checks passed: 52 Node lifecycle/config
checks, 11 normalized-runner safety checks and two Compose configuration checks.
No retries or weakened assertions were used. The final focused runner receipt is
`artifacts/auth-61f536f842f44c3bb609d6ec53836578/`; its cleanup receipt confirms
owned child/container cleanup and preservation of existing volumes. Chrome was
used because this host lacks the locked Playwright Chromium revision. Full final
normalized certification and hosted deployment verification were not run.

Full original reports, including uncommitted additions, are preserved in the separate
`goalstats-handoff-evidence-2026-12-03/documentation-before-consolidation.zip` handoff bundle.
It is not part of a fresh clone; retain it alongside the existing logs, screenshots and cleanup receipts.

- November 29, 2026: Home/shared-style acceptance recorded 471 unit/component tests, 48 normalized browser tests, 13 Home/Demo tests and 24 responsive captures. The subsequent full-view visual run recorded 51 normalized tests, 13 Home/Demo tests, 34 lifecycle checks, two Compose checks, 11 runner-safety checks and 24 final captures. Empty-state captures were not proof of populated behavior; the later run added populated acceptance.
- December 2, 2026: an earlier full integration run recorded 478 unit tests and 47 passing/one failing normalized case. The reviewed-recovery evaluation returned an unexpected 504 at about 31.8 seconds with the existing 30-second upstream timeout. No assertion or timeout was weakened. Later passing backtesting does not establish a root cause or permanent fix.
- December 2, 2026: final eight-view acceptance recorded 495 unit/component/domain/API tests in 31 suites (427 active/shared in 23 suites and 68 inactive-reference cases in eight), 54 normalized browser cases including four populated capture cases producing 148 images across 32 primary view/viewport combinations and their sections, and 27 default browser cases (24 active Home/Content and three static Demo). ESLint, type generation, TypeScript and production build passed. The source receipt is `artifacts/frontend-certification-prompt4/report.html`; related owned-run logs and cleanup receipts remain local/ignored.
- December 3, 2026: 17 shell unit tests, 33 Home/Content browser cases, ESLint, TypeScript and production build passed. Home-bottom screenshots at 1440 × 740 showed the header expanding from x=64/width=1312 to x=0/width=1440 while retaining height 82. Detailed captures remain under `artifacts/header-full-width/`. Full-width header acceptance covers all eight routes at 1440, 768, 390 and 320px, including scrolled Home. The approved favicon was manually accepted in Chrome. Scope includes keyboard/anchor clearance, contained scrolling and responsive geometry, not exhaustive assistive-technology or formal WCAG certification.

The accepted wireframe ZIP SHA-256 is `892d4ac9b0cafa61d9cadf100a9a29b17d5ed945d53aa193730d79e11a727f84`; favicon SHA-256 is `4929a0265e46623169c025ea4afb7acd79c08a40ee2787d84568d90f034a6ba4`.
Older asset hashes in original reports describe earlier baselines, not replacements for these accepted files.

The final December 2 run also passed 52 Node lifecycle/configuration checks, 11 runner-safety checks, two Compose checks, Docker tooling/runtime builds and actual context exclusion of distribution assets/private configuration. Native startup returned HTTP 200 for eight routes and fourteen assets. All 48 real backtest calls returned 200 with logged durations 0.022–4.2 seconds. Installed Compose was 5.8.1; configuration compatibility tests do not establish execution on Compose 2.22. Real persisted create/PATCH responses were lost deliberately and reconciled without automatic write replay. These observations do not replace future runtime verification.

## Final full-stack certification — December 7, 2026

The integrated application passed local semester-submission certification. Backend:
2,034 tests in `make test`; 2,039 in full `make certify` (1,489 unit + 550 integration,
zero skipped), with 96.257095% combined statement/branch coverage against the unchanged
95% gate. Frontend: 535 unit/component tests, 52 lifecycle/configuration checks,
11 runner-safety checks, two Compose checks, lint, typecheck and production builds;
54 normalized browser cases, five real-account browser cases and 36 default browser
cases. Default and unit reruns are overlapping regressions, not additional unique cases.

The normalized Next process now declares its exact trusted loopback origin; isolated
Home/default browser fixtures declare a guest session. These fixture corrections do
not weaken origin, CSRF, authentication or coverage checks. The pinned-source backend
acceptance test retains real owner/session continuity across imports and restart.
Ten-view captures cover 320, 390, 768 and 1440px. All databases were owned disposable
PostgreSQL fixtures; no production database was connected.

The sibling `goalstats-full-certification-2026-12-07/` directory contains `report.html`,
raw logs, exact counts, execution/UTC timings, coverage JSON/XML/JUnit, 40 primary
screenshots and cleanup/source-preservation receipts. Failed diagnostic attempts remain
in the report, including the external Docker Desktop interruption and corrected test
setup failures. This evidence is local and is not a hosted deployment attestation.

## Registration origin regression — December 7, 2026

The native Next development server can normalize `request.url` to `localhost`
while a browser uses `127.0.0.1`. Previous focused authentication runs supplied
`GOALSTATS_APP_ORIGIN` explicitly and used only one hostname, masking this mismatch.
The local launcher fix alone did not change the environment of already-running
servers and did not cover both browser hostnames.

`PLAYWRIGHT_CHANNEL=chrome python3 scripts/test-auth.py` now exercises real
PostgreSQL-backed authentication without a runner-supplied origin, both loopback
hostnames, and a restart through the actual `make run` launcher. Set the channel
only when using installed Chrome; otherwise install the pinned Playwright browser.
The additional browser script submits real forms, refreshes the session, logs out,
and verifies missing CSRF, forged forwarding headers and cross-origin requests fail.

`PLAYWRIGHT_CHANNEL=chrome python3 scripts/test-auth-production.py` builds the
current frontend runtime and sibling backend runtime images and runs production-mode
Next/Flask against a new PostgreSQL database on an owned Docker network. An ephemeral
HTTPS test edge and certificate exercise the strict public-origin policy, server-only
service token, trusted HTTPS upstream and Secure session cookie. Test hostnames map
only inside that network/browser process. Browser acceptance of the ephemeral test
certificate is confined to this runner; Node verifies the upstream using the supplied
test CA. Database TLS/provider configuration is outside this transport regression.
No existing database, container or volume is modified. The runner records build,
migration, browser, server and cleanup evidence under `artifacts/goalstats-origin-*`.

The original full certification evidence remains historical. Regression evidence is
in sibling `goalstats-registration-fix-2026-12-07/`; see its report for final results.

## Guest access regression coverage — December 7, 2026

The [approved policy](access-policy.md) replaces anonymous feature interactions with
public initial previews. Backend router tests use real PostgreSQL sessions for
protected contract cases; fresh clients verify 401 and unchanged database snapshots.
Query budgets include two read-only session/user queries while retaining the existing
domain query limits. Frontend unit fixtures explicitly authenticate interaction cases.
Real browser tests cover all ten public entry views, disabled guest controls, direct
Flask/gateway denial, authenticated controls, keyboard protection, session expiration,
and cross-tab logout. Existing ownership and uncertain-write assertions remain.
Run the existing owned authentication runner with Node 24: python3 scripts/test-auth.py
from goal-stats-app. It provisions only disposable owned data. The normalized runner
additionally exercises authenticated comparisons, prediction workflows, tournaments
and backtests against historical data. No test timeouts or assertions are relaxed.


Workspace correction coverage adds `tests/auth/workspace-boundary.spec.ts`: native
inert focus exclusion, mouse/keyboard/touch input, 32 responsive guest/auth captures,
all-ten-view account navigation, delayed verification, unavailable-state recovery,
populated conditional controls, cross-tab clearing and preservation of typed public
forms. The normalized outage case stops only its owned Flask process and checks the
public shell and locked workspace in all four views before restarting it. Fault-injected
revalidation tests complement that real outage; neither substitutes for backend security.
