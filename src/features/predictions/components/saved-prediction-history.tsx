"use client";
import { Feedback } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { displayScenario } from "@/lib/football";
import { formatSavedDate } from "@/lib/format/date";
import type { PredictionsViewController } from "../hooks/use-predictions";
import { SmallProbability } from "./prediction-cards";

type Props = Pick<PredictionsViewController, "history" | "historyError" | "loadingHistory" | "scenarioId" | "historyOffset" | "loadHistory" | "percentFraction" | "loadSnapshot"> & { prediction: import("@/lib/football").PredictionPresentation; scenario: import("@/lib/football").ScenarioDisplay; historyPagination: React.ReactNode };
export function SavedPredictionHistory({ history, historyError, loadingHistory, scenarioId, historyOffset, loadHistory, percentFraction, loadSnapshot, scenario, historyPagination }: Props) {
  return (<section className="analysis-panel mt-8 rounded-2xl border border-white/10 p-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">
          Saved Predictions
        </p>

        <h2 className="mt-2 text-2xl font-semibold">
          Previous Predictions
        </h2>

        <p className="mt-2 text-sm text-zinc-400">
          Saved predictions for {scenario.team1} vs{" "}
          {scenario.team2}.
        </p>
      </div>

      <Button
        type="button"
        onClick={() => void loadHistory()}
        disabled={loadingHistory}
        className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold transition hover:bg-white/10 disabled:opacity-50"
      >
        {loadingHistory
          ? "Loading..."
          : "Refresh"}
      </Button>
    </div>

    {loadingHistory && <Feedback>Loading prediction history...</Feedback>}
    {historyPagination}
    {historyError && (
      <Feedback role="alert" className="mt-5 rounded-xl border border-red-400/30 bg-red-500/20 p-4 text-red-200">
        {historyError}
      </Feedback>
    )}

    {!loadingHistory &&
      !historyError &&
      history.length === 0 && (
        <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-5 text-zinc-400">
          {historyOffset > 0
            ? "No predictions on this page. Use Previous predictions to see earlier records."
            : scenarioId
              ? `No saved predictions exist for scenario #${scenarioId} yet.`
              : "This preview has not been saved."}
        </div>
      )}

    {history.length > 0 && (
      <div className="prediction-history-list mt-5 space-y-3" role="region" aria-label="Saved prediction records" tabIndex={0}>
        {history.map((snapshot) => {
          const savedPrediction =
            snapshot.output;

          const savedState =
            displayScenario(snapshot.input_snapshot, snapshot.input_snapshot.team1_name, snapshot.input_snapshot.team2_name);

          return (
            <div
              key={
                snapshot.prediction_id
              }
              className="rounded-xl border border-white/10 bg-white/5 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-zinc-400">
                    {formatSavedDate(
                      snapshot.generated_at
                    )}
                  </p>

                  <p className="mt-1 text-lg font-bold">
                    {savedState.team1}{" "}
                    {savedState.team1_stats.goals}
                    <span className="mx-2 text-zinc-500">
                      –
                    </span>
                    {savedState.team2_stats.goals}{" "}
                    {savedState.team2}
                  </p>

                  <p className="mt-1 text-sm text-zinc-400">
                    Minute {savedState.minute}
                    {savedState.extra_minute
                      ? `+${savedState.extra_minute}`
                      : ""}
                  </p>
                </div>

                <Button
                  type="button"
                  onClick={() =>
                    loadSnapshot(snapshot)
                  }
                  className="rounded-lg goalstats-primary px-4 py-2 text-sm font-semibold text-white transition"
                >
                  Open saved prediction
                </Button>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <SmallProbability
                  label={`${savedPrediction.team1} Win`}
                  value={percentFraction(
                    savedPrediction.probabilities
                      .team1
                  )}
                />

                <SmallProbability
                  label="Draw"
                  value={percentFraction(
                    savedPrediction.probabilities
                      .draw
                  )}
                />

                <SmallProbability
                  label={`${savedPrediction.team2} Win`}
                  value={percentFraction(
                    savedPrediction.probabilities
                      .team2
                  )}
                />
              </div>
            </div>
          );
        })}
      </div>
    )}
  </section>);
}
