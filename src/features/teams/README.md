# Teams — Historical Statistics and Comparison

`/teams` browses the normalized historical catalog and compares two selected teams.
Unknown ratings and rankings remain unavailable; historical totals are not prediction inputs.

Each team has a backend-provided summary of all matching imported records: matches,
wins, draws, losses, goals scored/conceded, goal difference, and World Cup appearances.
Scores include extra time and exclude shootouts; tied recorded scores count as draws.
The available records do not establish complete historical coverage.

The comparison history uses pages of 50 records, ordered by match date then match ID.
Previous/Next history page advances the head-to-head and both team lists together;
Next is available while any list has a full page. A shorter list can have no records
on a later page. Changing either team resets the page; late responses are discarded.
Summary totals are fetched independently and never calculated from a history page.
Refresh reloads both summaries and the current comparison page.

The view uses a consistent unfiltered scope. It does not expose competition/date
controls because the comparison endpoint does not support them. The summary client
supports the backend's competition and inclusive date filters for scoped callers,
and rejects responses whose team or echoed filters differ from the request.

Loading, successful empty records, and failures have distinct presentations.
Only successful summaries display totals; history failures never claim an empty dataset.

Contracts: `src/lib/football.ts`; summary requests: `api/team-summary.ts`;
view: `views/teams-view.tsx`; summary presentation: `components/team-summary.tsx`.

## Integration

Browser requests use the same-origin `/api/football` proxy, forwarded to Flask `/api/v1`:

- `GET /catalog/teams`: normalized team identities and nullable ratings.
- `GET /catalog/teams/{id}/summary`: full-history totals, independent of pagination.
  `getTeamSummary` validates the response, requested team, and echoed `competition_id`,
  `date_from`, and `date_to` filters. Date bounds are inclusive; omitted filters are null.
- `GET /catalog/matches/insights?team1_id=…&team2_id=…&limit=50&offset=…`:
  head-to-head and individual histories, ordered by match date then match ID. The same
  offset applies independently to all three lists. This endpoint has no competition/date filters.

The Teams view requests both summaries without filters, matching its comparison scope.
Backend summary metrics are authoritative. Never derive aggregate totals from a page.
Check HTTP status before parsing; preserve abort signals and discard stale responses.
Backend URLs and credentials belong only in the server proxy, never these browser clients.

## Data and presentation invariants

Own catalog filtering, selection, comparison models, and display transformations. Team identifiers are positive integers (`team_id`, bounded at 2147483647); names are display labels. Do not duplicate backend rating or prediction formulas.

## Presentation

Compose the team catalog, rating/ranking details, and comparison. Show missing metadata honestly. Label imported undated history as history, not recent form.

## Entry points and verification

`views/teams-view.tsx` composes the shared shell and feature presentation. The Next.js route delegates to that view; its component tests are colocated. Use [frontend testing](../../../docs/testing.md) for real workflow verification and [architecture](../../../docs/architecture.md) for shared boundaries. The accepted visual reference is `teams-view.png` in the separately distributed `assets/goal-stats-wireframes.zip`.
