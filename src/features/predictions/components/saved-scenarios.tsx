"use client";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import { formatSavedDate } from "@/lib/format/date";
import Link from "next/link";
import type { PredictionsViewController } from "../hooks/use-predictions";

type Props = Pick<PredictionsViewController, "authenticated" | "scenarios" | "scenarioOffset" | "setScenarioOffset" | "setScenarioRefresh" | "scenariosLoading" | "scenariosError" | "pageSize">;
export function SavedScenarios({ authenticated, scenarios, scenarioOffset, setScenarioOffset, setScenarioRefresh, scenariosLoading, scenariosError, pageSize }: Props) {
  return (<section aria-label="Saved scenarios" className="analysis-panel mt-8 rounded-2xl border border-white/10 p-6">
    <h2 className="text-2xl font-semibold">Saved Scenarios</h2>
    <p className="mt-2 text-sm text-zinc-400">Browse persisted hypothetical scenarios. Preview state is temporary; saved records can be reopened in a new browser session.</p>
    {!authenticated && <p className="mt-3"><Link href="/login">Log in to view your saved records</Link></p>}
    <Button type="button" className="mt-3 underline" disabled={!authenticated || scenariosLoading} onClick={() => setScenarioRefresh(value => value + 1)}>Reload scenarios</Button>
    {scenariosLoading && <Feedback role="status">Loading saved scenarios...</Feedback>}
    {scenariosError && <Feedback role="alert" className="mt-3 text-red-200">{scenariosError}</Feedback>}
    {!scenariosLoading && !scenariosError && scenarios.length === 0 && <p>No saved scenarios on this page.</p>}
    {!scenariosLoading && !scenariosError && <ul className="saved-records-list mt-4" tabIndex={0} aria-label="Saved scenario records">{scenarios.map(record => <li key={record.scenario_id} className="rounded-xl border border-white/10 bg-white/5 p-4">
      <p>{record.title || `${record.team1_name} vs ${record.team2_name}`} · Scenario #{record.scenario_id}</p>
      <p className="text-sm text-zinc-400">{record.team1_name} vs {record.team2_name} · {formatSavedDate(record.created_at)}</p>
      <a className="mr-4 underline" href={`/predictions?scenario_id=${record.scenario_id}`}>Open predictions for scenario #{record.scenario_id}</a>
      <Link className="underline" href={`/matches?scenario_id=${record.scenario_id}`}>Reopen scenario #{record.scenario_id}</Link>
    </li>)}</ul>}
    <div className="mt-4 flex flex-wrap items-center gap-4">
      <Button type="button" disabled={scenariosLoading || scenarioOffset === 0} onClick={() => setScenarioOffset(value => Math.max(0, value - pageSize))}>Previous scenarios</Button>
      <span>Scenario page {scenarioOffset / pageSize + 1}</span>
      <Button type="button" disabled={scenariosLoading || !!scenariosError || scenarios.length < pageSize} onClick={() => setScenarioOffset(value => value + pageSize)}>Next scenarios</Button>
    </div>
  </section>);
}
