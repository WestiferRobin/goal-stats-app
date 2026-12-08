# GoalStats frontend architecture

The ten-view frontend implements the accepted navy/pink wireframes using the
existing feature architecture. Form values, calculations, URLs and workflows retain their established owners. Login/Register and session-aware saved workflows are implemented.
The ten pages share a header, navigation, main landmark and footer. `/demo`
remains a separate disabled historical reference.

## Composition and ownership

```text
App Router page
  → feature view + PageLayout
      → feature hook (request lifecycle and workflow state)
      → feature presentation components
          → shared UI primitives
      → feature API clients
          → /api/football allowlisted proxy
              → server-only HTTP transport
                  → Flask /api/v1 services → repositories → PostgreSQL
```

The backend still owns prediction mathematics, persistence and authorization.
Historical evaluation additionally reads approved versioned evidence files.
No frontend engine, ORM, authentication provider or global state framework was added.

- `src/app`: Ten route entry points, root document/fonts, error/loading boundaries and existing proxy/static route handlers

- `src/styles/tokens.css`: Existing surface colors, action/focus colors, typography, spacing and image/gradient tokens; fixed dark navy/pink theme (`color-scheme: dark`), no theme toggle

- `src/app/globals.css`: Tailwind import, token import, native element baseline, shared card/action and evaluation-table styles

- `src/components/layout`: `PageLayout`, `ApplicationHeader`, `ApplicationFooter`; consistent landmarks and route geometry presets

- `src/components/view-navigation.tsx`: All eight destinations, same labels/order, `aria-current`

- `src/components/ui`: Native-prop buttons/form controls/tables, feedback, cards/stat rows and percentage bar rendering

- `src/features/*/views`: Route-level composition, preserving PageLayout and existing client/server boundaries

- `src/features/*/components`: Feature presentation; TeamSummaryCard is an accepted small resource container using its API client

- `src/features/*/hooks`: State/effects/cancellation and mutation outcome handling; typed controller return contracts

- `src/features/*/api`: Normalized endpoint paths, HTTP methods, bodies, signals and feature-specific response handling

- `src/features/*/domain`: Existing analytics request builders/decoders and pure assumption-package parsing/presentation helpers

- `src/lib/football.ts`: Existing shared normalized contracts, validation and snapshot/preview adapters; preserved as the stable domain facade

- `src/lib/api/browser-json.ts`: Browser JSON transport for decoded catalog/tournament reads; safe existing errors and abort behavior

- `src/lib/api/client.ts`: Existing server-only upstream transport; never imported into browser features

- `src/lib/format/date.ts`: Shared existing timestamp display/fallback behavior

## Feature ownership

### `/`

`HomeView`: existing hero, four feature cards, scenario introduction; shared shell/footer

### `/matches`

`useMatches` + `HistoricalMatches`, `ScenarioForm`, `StatInput`, `PreviewSummary`; `?scenario_id=N` reopens saved state, `?preview=1` restores tab preview

### `/teams`

`useTeams` + `TeamSelection`, `TeamResults`, comparison/profile/history components and existing `TeamSummaryCard`

### `/predictions`

`usePredictions` + `SavedScenarios`, `PredictionResults`, `SavedPredictionHistory`, shared cards; no query uses preview, `?scenario_id=N` selects a scenario, `?prediction_id=P` selects immutable saved output

### `/analytics`

`MatchAnalytics` / `useMatchAnalytics` / revision charts; independently mounted `TournamentPanel` / `useTournament` / `TournamentResults`; `BacktestingPanel` / `useBacktesting` / `BacktestingResults`

### `/about`

Existing static sections and portraits in shared shell

### `/blog`

Existing four developer reflections in shared shell

### `/project`

Existing project information, architecture image and all Phase 1 resource links in shared shell

Both record-ID query parameters together remain invalid in Predictions/Analytics.
Monte Carlo and backtesting remain sections, not new routes or unmounting tabs.
Login and Register are account routes. All four feature views retain public previews,
but their controls require a session under the [approved policy](access-policy.md).
No additional detail routes or menus with unsupported actions were introduced. All existing navigation links retain their URLs.

## Shared interface

`PageLayout` accepts `currentPath`, `children`, a background `variant` and an optional
`accountControls` composition slot. Its presets select route backgrounds: Home, Matches, analysis, empty prediction,
content and Project. Shared shell styles define responsive container widths
and padding in shared shell styles. The header and footer are outside the single main landmark. Presets centralize route geometry without coupling it to feature behavior.

`tokens.css` centralizes the navy/pink surfaces and original image/gradient backgrounds. Home aliases the shared stadium workspace background; Matches retains its own image. Original assets are preserved.
Tailwind's existing palette, font-size and responsive scales remain the shared
utility foundation; its spacing scale uses the centralized quarter-rem unit.
Home uses the already-loaded Geist body font, navy control
surfaces and shared border/focus tokens. Home has a scoped CSS module for its visual
composition. The remaining feature/editorial views use `src/styles/feature-pages.css`, scoped
by the shared shell. Home retains its approved scoped module.

- `Button` preserves native button props and default submit behavior. Optional
  primary/secondary variants reuse existing styles. A shared secondary-action
  class and panel-control class consolidate repeated analytics styling.
- `Input`, `Select`, `Textarea`, and `Table` accept native React props. They retain
  values, constraints, labels, events and refs without implicit coercion or new
  validation. These are the shared styling/interface boundary, not a form library.
- `Card`, `MetricCard`, and `StatLine` replace repeated card/metric markup.
  `MetricCard.compact` preserves the original Matches radius.
- `Feedback` renders a paragraph with a status role by default; callers retain
  alert roles and feature-specific messages. It performs no retry or state changes.
- `TableScroll` retains the named, keyboard-focusable evaluation region and the
  existing numeric/non-numeric table width behavior.
- `PercentageBar` renders an already-converted percentage. It does not normalize,
  clamp, infer units or calculate probabilities. Existing callers retain their
  exact conversion/bounding behavior and adjacent numeric labels.

Feature components use explicit typed props, often `Pick` projections of their
feature controller, to identify the values and actions required for rendering.
Controllers own workflow state once. `TeamSummaryCard` separately owns its small historical-summary request lifecycle; keyed team/refresh remounts, AbortController and stale-result guards preserve correct totals.
No generic service registry, state store or dependency was added.

## API integration

The gateway exposes 17 football operations. The authoritative human contract is the
[backend API reference](https://github.com/WestiferRobin/goal-stats-service/blob/master/docs/api.md);
Flask schemas/generated OpenAPI define executable validation. Frontend feature API
modules own resource paths, bodies and AbortSignals, not duplicate backend schemas.

Scenario/prediction mutations intentionally preserve HTTP status and raw response
outcomes so controllers can distinguish rejection, success and uncertainty, including
an unparseable 2xx response. No automatic write retries occur. Normalized integer IDs,
bodyless saved generation, safe errors and immutable snapshot semantics remain intact.
The Next gateway allowlists routes, validates targets and limits requests. Its
server-only service credential is never a browser user identity.

## State, validation and persistence invariants

- Local React hooks own drafts and loading/error state. Integer record IDs in
  existing URLs remain the durable navigation mechanism. No global store or new
  query-state abstraction is required.
- Matches retains both team IDs, ten explicit strengths and all 21 match-state
  values. Blank strength is not zero. Possession and shot validation remain in
  the existing pure contracts. Hidden saved metadata is preserved.
- Preview POST calculates without persistence; the versioned
  `goalstats-current-prediction` sessionStorage payload remains unchanged.
- Predictions creates a scenario, retains its ID, then sends a genuinely bodyless
  generation POST. These remain separate transactions. Generating another result
  reads current saved scenario state, not the old displayed preview.
- The pending-save marker, mounted/request guards, uncertain-create/generate
  recovery and explicit record-review acknowledgement remain in `usePredictions`.
  No automatic write retries or idempotency assumptions were added.
- PATCH changes only mutable state and does not generate a result. Uncertain PATCH
  requires reopening before retry. Team/strength changes still require a new
  scenario preview; existing validation prevents an invalid saved-state patch.
- Saved predictions use immutable input snapshots and outputs. Reading never
  reruns the engine or substitutes current catalog ratings.
- Historical filters do not populate hypothetical in-play statistics. Histories
  retain 50-row paging and original order. Summary totals remain independent of
  paginated history. Nullable/unavailable values are not converted to zero.
- Analytics reverses only the current newest-first history page for chronological
  revision displays. Generation time is not necessarily match-minute order.
- Simulation retains ordered adjacent slots, 4/8/16/32 sizes, 1000–2000 runs,
  optional seed including zero, explicit strengths and prefill confirmation.
- Evaluation retains all datasets/models/modes/recovery/protocol branches,
  explicit assumption parsing, stale-result clearing and timeout handling. It
  keeps evidence-unavailable results separate from failures, blocks unsupported
  1991 accuracy and preserves research/prospective-validation limitations.

## Authentication boundary

`src/features/auth` owns login, registration, account controls and browser session
observation. The authoritative session store has verifying, guest, authenticated and
unavailable states; only authenticated permits protected requests. AccountControls
and FeatureAccess subscribe to that store. `SessionBoundary` verifies the session before restoring private feature
state, rechecks on focus/visibility and periodically, and remounts private controllers
on account changes without remounting public account forms. Concurrent verification
requests are deduplicated per revision. Cross-tab notifications carry no credentials. Logout, expiration
and account switches discard private browser state and reject stale responses;
a public guest preview may survive first login. A service outage does not erase an
uncertain-write marker or automatically retry mutations.

The optional `PageLayout.accountControls` slot composes verified account controls
without moving football workflow ownership. `/api/auth` and `/api/football` retain
explicit route allowlists, destination validation and sanitized errors. Shared gateway
security validates Origin, CSRF and forwarding assertions, forwards only the session
cookie to auth/protected routes, and maps backend cookie paths without letting the
legacy-cookie deletion erase the new session. `SERVICE_API_TOKEN` remains server-only.

Flask enforces feature interaction authentication and saved-record ownership from
PostgreSQL sessions. PageLayout keeps its public heading outside the shared
FeatureAccess prompt and inert, dimmed workspace (with disabled native form controls)
for Matches, Teams, Predictions and Analytics; Teams avoids detailed fetches
until authenticated. The gateway/browser share route classification while Flask
independently checks its own endpoints. The service token
never grants a user identity. Other users’ and ownerless records return 404; missing
sessions return 401; denied request-security checks return 403. Browser visibility
controls complement these backend checks rather than replacing them.

## Inactive reference code

Item/Action API/domain modules, forms and isolated tests remain inactive reference
code. `LandingView` remains inactive; Home imports the existing `HomeView`.
`/demo` retains static HTML/assets, disabled controls, no API networking and its
CSP restrictions. Jinja remains unexecuted. Do not reconnect these references.

See [testing](testing.md) for supported checks and evidence limitations.

## Loading, failure and recovery boundaries

Root `loading.tsx` announces “Loading GoalStats…” through shared Feedback. Root
`error.tsx` uses generic safe copy, alert feedback and a native Button invoking the
installed Next.js `retry()` callback (refetch and rerender). `reset()` is supported
but only rerenders. Each fallback renders one main; root layout has no main, and
fallbacks replace page content without moving the application shell. These are
segment boundaries, not a custom root-layout `global-error` implementation.
Focused tests verify rendering/focus/callback delegation, not actual server refetch.
Existing owned integration tests independently verify feature/proxy outage recovery.

Feature hooks retain loading, empty, unavailable and failed states independently.
Safe errors and cancellation stay at their existing API/controller boundaries;
recovery actions never automatically replay an uncertain mutation.

## Design rationale

- TeamSummaryCard is a tested resource container; extraction into a hook is optional.
- About, Blog and Project are static server pages. They need no artificial hooks,
  API clients or domain layers. Blog and Project use server presentation components for their grouped content.
- Resource-owned public API functions can be reused across features. Do not clone
  endpoints to enforce folder isolation or import another view's stateful UI.
- Scoped Home CSS and feature/editorial rules remain valid alongside shared tokens.
  Small repeated field lists remain local when they express feature-specific presentation.
- Item/Action and LandingView are inactive product references. Demo remains a
  reachable static reference, with disabled controls and restrictive CSP.

Authentication integration is described in the backend Gold Team guide.

## Development and test infrastructure

`Makefile`, `scripts/development/` and `docker/` provide existing local lifecycle,
version policy and Docker stages. Root `.dockerignore` excludes `/assets/` distribution
packages while retaining `src/` and `public/`. No runtime-stage redesign occurred.
Colocated Vitest tests cover contracts, domains and components. `tests/e2e/` contains
Home/Content acceptance, static Demo reference tests and owned normalized integration.
Node tests cover lifecycle and Playwright selection; Python tests cover Compose and
runner safety. See testing.md for commands, ownership guards and evidence limits.

## Implemented directory structure

Tests are colocated beside their owners; this compact tree groups existing files.
This portable source-oriented tree excludes generated/private content. Dated full inventories were local evidence, not required reader dependencies.

```text
goal-stats-app/
├── src/
│   ├── app/
│   │   ├── layout.tsx, page.tsx, globals.css, icon.svg
│   │   ├── loading.tsx, error.tsx, fallbacks.test.tsx, capabilities.test.tsx
│   │   ├── {about,analytics,blog,matches,predictions,project,teams}/page.tsx
│   │   ├── api/football/[...path]/{route.ts,route.test.ts}
│   │   └── demo/ (static route handlers)
│   ├── components/
│   │   ├── layout/ (PageLayout, ApplicationHeader, ApplicationFooter, tests)
│   │   ├── ui/ (button, form-controls, card, table, feedback, percentage-bar)
│   │   └── view-navigation.tsx
│   ├── styles/{tokens.css,feature-pages.css}
│   ├── features/
│   │   ├── home/ (views, HomeView + scoped CSS; inactive reference APIs/domain/forms)
│   │   ├── matches/ (views, components, useMatches, catalog/scenarios APIs, shared domain contracts)
│   │   ├── teams/ (views, components including summary container, useTeams, APIs, shared domain contracts)
│   │   ├── predictions/ (views, components, usePredictions, API, shared domain contracts)
│   │   ├── analytics/ (views, components, three hooks, APIs, domain builders/decoders)
│   │   └── {about,blog,project}/views/ (server-rendered informational views)
│   ├── lib/ (football contracts, api transports/errors, date format, fixtures, legacy env)
│   └── demo/ (preserved static assets and inactive Jinja reference)
├── tests/e2e/ (home, content, demo, normalized, tournament, backtesting, visual captures;
│              inactive live-home and live-football references)
├── scripts/
│   ├── development/ (local lifecycle/version tools and tests, playwright-config.test.mjs)
│   ├── normalized/ (prepare, run, wait, runner safety tests)
│   └── test-normalized.py, test-local-compose.py, test.sh, develop.sh, retired test-home.sh
├── docker/ (existing Compose configurations, normalized Dockerfile, Caddy config)
├── public/ (images, portraits, deliverables, icons)
├── docs/ (architecture, development, deployment, testing and remaining work)
├── assets/goal-stats-wireframes.zip (visual reference only; excluded from Docker context)
└── Dockerfile, Makefile and existing Next/TypeScript/Vitest/Playwright/package configuration
```

## Shared header and visual reference

`ApplicationHeader` is a client component for DOM measurement, not authentication.
The outer header is full-width, opaque navy, sticky at top with z-index 20; inner
padding keeps branding/navigation aligned to the centered content. ResizeObserver
updates `--application-header-height`; document scroll padding adds clearance for
anchors and keyboard focus as responsive navigation wraps. Keep that measurement,
the single main landmark, contained workspace scrolling and existing footer behavior.
`PageLayout.accountControls` remains an optional ReactNode slot, empty by default.

The approved pink flaming-ball favicon was manually accepted in Chrome. Preserve
`src/app/icon.svg`, the shared logo and accepted ten-image wireframe ZIP. Login/Register
images establish desktop direction; the implementation additionally verifies responsive
password controls and session transitions. Phase 1 PDFs/ER image are historical; the
[current database map](https://github.com/WestiferRobin/goal-stats-service/blob/master/docs/database.md#current-schema)
describes the 13-table implementation.

## Why these boundaries matter

Thin routes keep URL ownership separate from feature behavior. Shared native-prop
controls provide consistent appearance and accessibility without hiding validation.
Feature hooks preserve one owner for drafts, cancellation and uncertain saves; pure
domain helpers are independently testable. Server-only gateway credentials protect
the service boundary. Flask remains authoritative for calculation/persistence and
owner authorization; hiding a frontend button cannot enforce access.

See [remaining work](TODO.md), [testing](testing.md) and the single
[Gold Team guide](https://github.com/WestiferRobin/goal-stats-service/blob/master/docs/development.md#gold-team-implementation-guide).
