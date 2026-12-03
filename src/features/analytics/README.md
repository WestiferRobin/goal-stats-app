# Analytics — implemented analysis and research workflows

`/analytics` composes MatchAnalytics, TournamentPanel and BacktestingPanel in the
shared shell. Their three hooks own request/state/cancellation/recovery; result and
revision-chart components render outputs. API/domain boundaries remain separate.

Match analysis accepts a validated preview or immutable saved prediction, plus
scenario-scoped paginated history. Mixed v1/v2 results are not recalculated.
Generation time is not match-minute order. Attack pressure is not a contract field.

Tournament simulation calls POST `/api/football/competitions/simulate`. It supports
ordered 4/8/16/32-team brackets, explicit hypothetical strengths, bounded run counts
and deterministic seeds. Backtesting calls POST `/api/football/evaluations/backtests`
with approved evidence and explicit evaluation modes/assumption packages. Both are
implemented, not placeholders. Research metrics are not prospective validation;
strict historical evaluation does not currently establish validated accuracy.

Public resource clients from Teams and Predictions supply catalog names and saved
results/history. Analytics owns tournament/backtesting clients and pure request
builders/decoders. Backend prediction mathematics remains on the server.

See [architecture](../../../docs/architecture.md) for shared layer responsibilities.

## Integration

GET `/api/football/predictions/{id}` loads saved analytics; GET `/api/football/scenarios/{id}/predictions?limit=50&offset=...` loads paginated history. Existing routes accept prediction_id or scenario_id queries. Validated temporary previews may be displayed without fake saved history. `tournament.ts` calls POST `/api/football/competitions/simulate` with explicit strengths and ordered bracket inputs.

`backtesting.ts` calls POST `/api/football/evaluations/backtests` with validated dataset/model/mode inputs. Both are implemented; neither sends retired prototype requests.

## Data and presentation invariants

Existing charts read model values from SavedPrediction.output, match state and strength assumptions from input_snapshot, and timestamps from generated_at. Each newest-first page is reversed for chronological charts. These are saved hypothetical scenario revisions, not historical match telemetry; generation order need not follow match-minute order. Nullable catalog ratings and ranks stay unavailable; no presets or accuracy claims are fabricated.

## Presentation

Render stable momentum and saved probability, possession, and expected-goal trends. Keep loading, empty-history, and unavailable states in the view. Attack pressure and accuracy must not be fabricated when the API lacks them.

## Entry points and verification

`views/analytics-view.tsx` composes the shared shell and feature presentation. The Next.js route delegates to that view; its component tests are colocated. Use [frontend testing](../../../docs/testing.md) for real workflow verification and [architecture](../../../docs/architecture.md) for shared boundaries. The accepted visual reference is `analytics-view.png` in the separately distributed `assets/goal-stats-wireframes.zip`.
