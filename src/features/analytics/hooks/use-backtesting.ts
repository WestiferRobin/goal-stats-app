"use client";
import { loadTeams } from "@/features/teams/api/teams-api";
import React from "react";
import { evaluateBacktest } from "../api/backtesting";
import { parseAssumptionPackage } from "../domain/assumption-package";
import { buildBacktestRequest, datasetId, fullDatasetId, productionModel, type BacktestResult, type Case, type Draft } from "../domain/backtesting";
const message = (e: unknown) => e instanceof Error ? e.message : "Evaluation failed. Please retry.";

export function useBacktesting() {
  const [draft, setDraft] = React.useState<Draft>({ dataset: datasetId, mode: "strict_historical", offset: "0", limit: "1", packageId: "", assumptions: [] });
  const [assumptionJson, setAssumptionJson] = React.useState("");
  const [names, setNames] = React.useState<Record<number, string>>({});
  const [catalogError, setCatalogError] = React.useState(false);
  const [cohort, setCohort] = React.useState<Case[] | null>(null);
  const [result, setResult] = React.useState<BacktestResult | null>(null);
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [operation, setOperation] = React.useState<"evaluate" | "inspect">("evaluate");
  const active = React.useRef<AbortController | null>(null);
  React.useEffect(() => {
    const controller = new AbortController();
    loadTeams(controller.signal).then(teams => { if (!controller.signal.aborted) setNames(Object.fromEntries(teams.map(t => [t.team_id, t.name]))); })
      .catch(() => { if (!controller.signal.aborted) setCatalogError(true); });
    return () => { controller.abort(); active.current?.abort(); active.current = null; };
  }, []);
  function change(next: Draft, clearCohort = false) {
    active.current?.abort(); active.current = null; setLoading(false); setError(""); setResult(null);
    if (clearCohort) { setCohort(null); next = { ...next, assumptions: [] }; }
    setDraft(next);
  }
  async function run(inspect = false) {
    if (active.current) return;
    let request;
    try { request = buildBacktestRequest(inspect ? { ...draft, mode: "strict_historical" } : draft); }
    catch (e) { setOperation(inspect ? "inspect" : "evaluate"); setError(message(e)); return; }
    const controller = new AbortController(); active.current = controller;
    setOperation(inspect ? "inspect" : "evaluate"); setLoading(true); setResult(null); setError("");
    const timer = window.setTimeout(() => {
      if (active.current !== controller) return;
      controller.abort(); active.current = null; setLoading(false); setError("Evaluation timed out. Use a smaller limit and retry.");
    }, 35_000);
    try {
      const data = await evaluateBacktest(request, controller.signal);
      if (controller.signal.aborted || active.current !== controller) return;
      if (inspect) {
        setResult(data);
        setCohort(data.cases);
        setDraft(current => ({ ...current, assumptions: data.cases.flatMap(c => [c.home_team_id, c.away_team_id].map(team_id => ({ match_key: c.match_key, team_id, star_power: "", clutch: "" }))) }));
      } else setResult(data);
    } catch (e) { if (!controller.signal.aborted && active.current === controller) setError(message(e)); }
    finally { window.clearTimeout(timer); if (active.current === controller) { active.current = null; setLoading(false); } }
  }
  function applyAssumptionPackage() {
    try { change(parseAssumptionPackage(assumptionJson, draft)); }
    catch (error) { setError(message(error)); }
  }
  const teamName = (id: number) => names[id] ?? `Team #${id}`;
  const full = draft.dataset === fullDatasetId;
  const research = Boolean(draft.predictionModel && draft.predictionModel !== productionModel);
  const retrospective = draft.mode === "retrospective_assumptions";
  return {
    applyAssumptionPackage,
    draft,
    assumptionJson,
    setAssumptionJson,
    names,
    catalogError,
    cohort,
    result,
    error,
    setError,
    loading,
    operation,
    change,
    run,
    teamName,
    full,
    research,
    retrospective,
  };
}
export type BacktestingPanelController = ReturnType<typeof useBacktesting>;
