# GoalStats frontend

## Submission archive and production status

The [public Project archive](https://goal-stats-app.vercel.app/project) hosts all six
Phase 1 and six Phase 2 PDF deliverables directly in the frontend. Phase 1 preserves
historical submitted content; Phase 2 reflects the approved final documentation.
The backend references this archive and does not duplicate its PDFs.

Focused production checks on December 7, 2026 passed registration, login, session
persistence, protected workspaces, saved-record persistence through a separate login,
and logout. Frontend authentication fix `b5f9987` retains exact-origin, CSRF and
secure-cookie protections. These results do not resolve the two earlier browser
test timeouts or establish the exact Render revision, production migration identity,
or backup/restore evidence. See [release notes](docs/release.md).

## Overview

GoalStats is Team Squared's CS 514 women's football analytics application. It combines
historical World Cup exploration, team comparisons, hypothetical predictions and saved
scenario analysis. This repository provides the website; the sibling
[goal-stats-service](https://github.com/WestiferRobin/goal-stats-service/blob/master/README.md) owns football calculations,
PostgreSQL persistence, migrations and HTTP contracts.

## Features

| View | Functionality |
| --- | --- |
| Home `/` | Project introduction and feature entry points |
| Matches `/matches` | Historical browsing, hypothetical inputs, previews and saved-state editing |
| Teams `/teams` | Catalog, dated profiles, historical summaries and comparisons |
| Predictions `/predictions` | Unsaved previews, scenario discovery, explicit saves and immutable prediction history |
| Analytics `/analytics` | Saved-result charts, tournament simulation and evidence-scoped backtesting |
| About `/about` | Project scope, team portraits and author reflections |
| Blog `/blog` | Complete attributed reflections and reading navigation |
| Project `/project` | Usage, data model, resources and historical academic deliverables |
| Login `/login` | Email/password login and session verification |
| Register `/register` | Validated account creation and password confirmation |

## Technology Stack

Next.js 16.4.6, React 19.2.9 and TypeScript, with shared CSS/Tailwind styling.
Use Node.js **24.22.3** and npm **11.19.1** (supported ranges are recorded in
`package.json`; `nvm install` and `nvm use` select the project Node version).

## Architecture

Thin App Router pages compose feature views. Feature hooks own workflow state,
feature API modules own requests, and shared layout/UI components keep presentation
consistent. Browser requests go through the server-only Next gateway to Flask.
All **17 football operations** retain their backend contracts. This separation keeps
calculations server-owned and makes UI behavior, transport and pure validation testable.
See [architecture and invariants](docs/architecture.md) and the authoritative
[backend API reference](https://github.com/WestiferRobin/goal-stats-service/blob/master/docs/api.md).

## Getting Started

Install Git, GNU Make, Docker with Compose V2 and the supported Node/npm versions.
The backend additionally requires Python 3.12. Clone both repositories side by side:

```sh
git clone https://github.com/WestiferRobin/goal-stats-service.git
git clone https://github.com/WestiferRobin/goal-stats-app.git
```

In a terminal in **each** repository, run:

```sh
make setup
make run
```

Start the backend first. Setup preserves existing `.env.local` files and starts
nothing. Backend startup prepares its local schema; frontend startup never manages
backend infrastructure. Use the printed frontend URL (`APP_PORT` defaults to 3000).
For a fully local stack, set `FOOTBALL_API_BASE_URL=http://127.0.0.1:5100`
in `.env.local`; the example otherwise selects Render and requires its private
service credential for mutations. Open the printed `http://127.0.0.1:<APP_PORT>` URL.
Keep credentials private. Stop native servers with Ctrl+C.

## Development

| Command | Purpose |
| --- | --- |
| `make setup` | Prepare configuration/dependencies and Docker images |
| `make run` | Foreground native Next.js development |
| `make deploy` | Local Docker frontend; not Vercel deployment |
| `make test` | Docker-backed lint, TypeScript, unit/component and lifecycle checks |
| `make stop` | Stop only owned frontend Docker resources; preserve volumes |
| `make help` | Command guidance |

Historical data imports are explicit backend operations; see the
[backend setup](https://github.com/WestiferRobin/goal-stats-service/blob/master/README.md). Do not reset a database or stop
unrelated applications to bypass startup errors. Detailed configuration, mode switching
and troubleshooting are in [development](docs/development.md).

## Testing

After dependencies are prepared, host checks are `npm run lint`, `npm run typecheck`,
`npm run test:unit` and `npm run build`. `make _e2e` owns a disposable frontend for
Home/Content/Demo browser checks. `make _e2e-normalized` exercises actual frontend,
Flask and disposable PostgreSQL workflows, including populated visual captures.
See [testing](docs/testing.md) for prerequisites, selection and safety boundaries.
Dated evidence and its limitations are summarized in [testing](docs/testing.md#verification-evidence).

## Deployment

The frontend supports local Docker and hosted Next.js on Vercel. Vercel uses the
server-only backend origin and matching service credential to call Render. The
service credential does not identify a user. See [Vercel configuration](docs/deployment.md#hosted-deployment).
Documented deployment steps do not establish current hosted availability.

## Documentation

- [Architecture, shared UI and state invariants](docs/architecture.md)
- [Development and deployment](docs/development.md)
- [Testing](docs/testing.md)
- [Remaining work](docs/TODO.md)
- [Gold Team implementation guide](https://github.com/WestiferRobin/goal-stats-service/blob/master/docs/development.md#gold-team-implementation-guide)
- [Feature ownership map](docs/architecture.md#feature-ownership)
- [Documentation index](docs/README.md)

The accepted visual reference is `assets/goal-stats-wireframes.zip`, including Login
and Register; it is not runtime content or a complete interaction specification.
The original PDFs in `public/deliverables/` and ER image are preserved **Phase 1**
academic artifacts. Use the [current backend database description](https://github.com/WestiferRobin/goal-stats-service/blob/master/docs/database.md#current-schema)
for the implemented 13-table schema. The wireframe ZIP is distributed separately; a Git clone does not contain it.

## Project Status

All ten views are implemented. `/demo` is a separate static historical reference.
Authentication and private-record enforcement are integrated. Saved scenarios and
predictions require their owner’s session. Initial previews remain public; feature
selections, filters, details and calculations require login. See the
[approved guest access matrix](docs/access-policy.md). Research outputs retain their evidence limitations and are not
proof of prospective prediction accuracy. See [remaining work](docs/TODO.md).
