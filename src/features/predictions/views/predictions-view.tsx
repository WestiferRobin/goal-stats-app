"use client";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import { formatSavedDate } from "@/lib/format/date";
import { usePredictions } from "../hooks/use-predictions";
import { PredictionResults } from "../components/prediction-results";
import { SavedScenarios } from "../components/saved-scenarios";

import { PageLayout } from "@/components/layout/page-layout";
import Link from "next/link";



export default function PredictionsView({
  accountControls,
}: {
  accountControls?: ReactNode;
} = {}) {
  const controller = usePredictions();
  const {
    result,
    history,
    error,
    setError,
    historyError,
    saveMessage,
    saving,
    loadingHistory,
    scenarioId,
    selectedScenario,
    scenariosLoading,
    scenariosError,
    initialLoading,
    historyOffset,
    setHistoryOffset,
    uncertain,
    setUncertain,
    historyReviewed,
    pageSize,
    clearPending,
    saveSnapshot,
    loadSnapshot,
  } = controller;

  const recovery = uncertain && <div role="alert" className="mt-4 rounded-xl border border-red-400/30 bg-red-500/20 p-4 text-red-200">
    {uncertain === "create" ? "A scenario creation may have completed. Inspect saved scenarios below before another creation." : "A prediction generation may have completed. Inspect saved history before another generation; retrying can append a duplicate."}
    <Button type="button" className="ml-3 underline" disabled={saving || (uncertain === "generate" ? !historyReviewed || loadingHistory || !!historyError : scenariosLoading || !!scenariosError)} onClick={() => { clearPending(); setUncertain(null); setError(""); }}>I reviewed the saved records; allow another attempt</Button>
  </div>;
  const historyPagination = scenarioId && <div className="mt-4 flex flex-wrap items-center gap-4">
    <Button type="button" disabled={loadingHistory || historyOffset === 0} onClick={() => setHistoryOffset(value => Math.max(0, value - pageSize))}>Previous predictions</Button>
    <span>Prediction page {historyOffset / pageSize + 1}</span>
    <Button type="button" disabled={loadingHistory || !!historyError || history.length < pageSize} onClick={() => setHistoryOffset(value => value + pageSize)}>Next predictions</Button>
  </div>;
  const discovery = <SavedScenarios {...controller} />;

  if (!result) {
    return (
      <PageLayout
  currentPath="/predictions"
  variant="prediction-empty"
  accountControls={accountControls}
  heading={<header className="data-heading">          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-pink-400">
            Prediction Analysis
          </p>

          <h1 className="mt-3 text-5xl font-bold">
            {initialLoading ? "Loading prediction..." : "No Prediction Loaded"}
          </h1>

          <p className="mt-4 max-w-2xl text-zinc-300">
            {selectedScenario
              ? "Open an existing saved prediction from the history below to view its analysis. If none exist yet, select Generate saved prediction."
              : "Create a match scenario first, then Goal Stats will show the full prediction analysis here."}
          </p>

</header>}
>

        {discovery}{recovery}

        <section className="analysis-panel mt-8 rounded-3xl border border-white/10 p-8">
          {initialLoading && <Feedback>Loading prediction...</Feedback>}
          {error && (
            <Feedback role="alert" className="mt-5 rounded-xl border border-red-400/30 bg-red-500/20 p-4 text-red-200">
              {error}
            </Feedback>
          )}

          <Link
            href={scenarioId ? `/matches?scenario_id=${scenarioId}` : "/matches?preview=1"}
            className="mt-6 inline-block rounded-xl goalstats-primary px-6 py-3 font-semibold text-white transition"
          >
            {selectedScenario ? "Reopen Scenario →" : "Build a Match Scenario →"}
          </Link>
          {selectedScenario && <div className="mt-4">
            <p>Scenario #{selectedScenario.scenario_id}: {selectedScenario.team1_name} vs {selectedScenario.team2_name}, minute {selectedScenario.match_minute}</p>
            <Button type="button" disabled={saving || !!uncertain} onClick={() => void saveSnapshot()}>Generate saved prediction</Button>
            {saveMessage && <Feedback role="status">{saveMessage}</Feedback>}
            {historyError && <Feedback role="alert">{historyError}</Feedback>}
            {loadingHistory && <p>Loading prediction history...</p>}
            {!loadingHistory && !historyError && history.length === 0 && <p>{historyOffset > 0 ? "No predictions on this page. Use Previous predictions to see earlier records." : `No saved predictions exist for scenario #${scenarioId} yet.`}</p>}
            {history.map(r => <Button type="button" key={r.prediction_id} onClick={() => void loadSnapshot(r)}>Open prediction #{r.prediction_id} · {formatSavedDate(r.generated_at)}</Button>)}
            {historyPagination}
          </div>}
        </section>
      </PageLayout>
    );
  }

  const { prediction, scenario } = result;

  return (
    <PageLayout
  currentPath="/predictions"
  variant="analysis"
  accountControls={accountControls}
  heading={<header className="data-heading"><p className="information-eyebrow">Prediction workspace</p><h1>{prediction.team1} <span>vs</span> {prediction.team2}</h1><p>{result.saved?`Saved prediction #${result.saved.prediction_id} · ${formatSavedDate(result.saved.generated_at)}`:`Unsaved hypothetical preview · ${prediction.model}`} · {scenarioId?`Scenario #${scenarioId} · `:""}<span>Minute {scenario.minute}{scenario.extra_minute?`+${scenario.extra_minute}`:""}{scenario.status?` · ${scenario.status}`:""}</span> · Current score {scenario.team1_stats.goals}–{scenario.team2_stats.goals}</p></header>}
>

      {recovery}
      <PredictionResults {...controller} prediction={prediction} scenario={scenario} historyPagination={historyPagination} discovery={discovery} />
    </PageLayout>
  );
}
