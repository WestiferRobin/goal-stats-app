# Matches — Match/Scenario View

## Ownership

Own the matchup and editable match state used to request a prediction.

Product route: `/matches`. The view browses historical records and edits hypothetical
scenario inputs separately. See the [feature map](../../../docs/architecture.md).

## Workflow

- Select two distinct teams from the backend catalog.
- Create a match/scenario and enter minute, score, and relevant statistics.
- Persist and reopen the relevant scenario/state.
- Navigate to the associated prediction.

## Data and current backend

`GET /api/football/catalog/teams` supplies teams. Catalog competitions and matches
support historical browsing with pagination and edition/team filters.
`POST /api/football/predictions/preview` calculates without saving. Predictions owns
scenario creation and generation; Matches reopens `GET /api/football/scenarios/{id}`
and PATCHes changed mutable fields without generating another prediction.

## Implementation notes

Historical matches are imported records; editable scenarios are hypothetical inputs.
A team pair is not a scenario identity. Keep editable inputs here; Predictions owns
the result presentation.

## Integration

The catalog uses normalized teams, competitions (`edition_label`), and match arrays with 50-record pages. POST `/api/football/predictions/preview` submits validated flat hypothetical inputs and returns engine output without persistence. Version-2 session storage transfers the unsaved preview to Predictions. GET `/api/football/scenarios/{id}` restores saved state; PATCH sends only changed mutable fields and never generates a prediction. Unknown PATCH outcomes require reopening before retry.

## Data and presentation invariants

The original 21 match inputs remain, with ten blank explicit strength assumptions (0–100). Shared pure validators in `src/lib/football.ts` enforce integer IDs, minute 0–120, counts 0–1000, red cards 0–11, possession tolerance 0.01, optional ranks and modifiers. Historical browsing never supplies hypothetical statistics. Team, strength, title and historical-match changes cannot be PATCHed; generate a preview and explicitly save a new scenario instead.

## Presentation

Compose team selection, match-state inputs, reset, and reopen-scenario controls. Keep draft inputs distinct from the last submitted state. Predictions owns detailed result presentation.

## Entry points and verification

`views/matches-view.tsx` composes the shared shell and feature presentation. The Next.js route delegates to that view; its component tests are colocated. Use [frontend testing](../../../docs/testing.md) for real workflow verification and [architecture](../../../docs/architecture.md) for shared boundaries. The accepted visual reference is `matches-view.png` in the separately distributed `assets/goal-stats-wireframes.zip`.
