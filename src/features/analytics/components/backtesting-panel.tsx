"use client";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import { useBacktesting } from "../hooks/use-backtesting";
import { BacktestingResults } from "./backtesting-results";
export { assumptionPackageLabel } from "../domain/presentation";

import { datasetId, editionCounts, fullDatasetId, pilotDatasetId, productionModel, researchModels } from "../domain/backtesting";

import { secondaryButtonClassName as button } from "@/components/ui/button";
import { panelControlClassName as control } from "@/components/ui/form-controls";

export default function BacktestingPanel() {
  const controller = useBacktesting();
  const {
    draft,
    assumptionJson,
    setAssumptionJson,
    catalogError,
    cohort,
    result,
    error,
    applyAssumptionPackage,
    loading,
    operation,
    change,
    run,
    teamName,
    full,
    research,
    retrospective,
  } = controller;

  return <section aria-labelledby="backtesting-heading" className="analysis-panel mt-10 rounded-3xl border border-white/10 p-6 text-white md:p-8">
    <h2 id="backtesting-heading" className="text-3xl font-bold">Model Evaluation — Backtesting</h2>
    <p className="mt-3 text-zinc-300">Experimental model diagnostics. Evaluate an approved historical cohort independently of saved hypothetical predictions. Recorded scores may include extra time; only verified regulation labels can be scored.</p>
    {draft.dataset === pilotDatasetId && <p className="mt-3">Two-match sample: New Zealand vs Norway and Australia vs Republic of Ireland, 20 July 2023. Retrospective assumption-based evaluation with experimental historical ratings. Two matches are insufficient for meaningful accuracy conclusions. No prospective forecasting claim. Strict mode remains unavailable.</p>}
    {full && <p className="mt-3">All 348 matches across nine editions are accounted for. 1991 has an 80-minute protocol and cannot be scored by the current model. Eligible 1995–2023 cases use the 90-minute protocol. Metrics never combine incompatible horizons. Historical ratings remain experimental; retrospective assumptions are not observations or validated prospective forecasts.</p>}
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      <label className="grid gap-2">Evaluation dataset<Select className={control} value={draft.dataset} onChange={e => change({ ...draft, dataset: e.target.value, predictionModel: productionModel, mode: "strict_historical", recovery: false, durationResearch: false, offset: "0", edition: "", limit: e.target.value === fullDatasetId ? "348" : e.target.value === pilotDatasetId ? "2" : "1" }, true)}><option value={datasetId}>Women&apos;s World Cup 1991–2023 (recorded v1)</option><option value={pilotDatasetId}>2023 Retrospective Evaluation Pilot</option><option value={fullDatasetId}>Full World Cup Evidence — 1991–2023</option></Select></label>
      {full && <label className="grid gap-2">Evaluation model<Select className={control} value={draft.predictionModel ?? productionModel} onChange={e => change({ ...draft, predictionModel: e.target.value, mode: "strict_historical", recovery: e.target.value !== productionModel || draft.recovery, packageId: "", assumptions: [] }, true)}><option value={productionModel}>Existing five-input model</option>{researchModels.map((m, i) => <option key={m} value={m}>{["Three-input reweighted", "Three-input cross-goal-rate", "Three-input calibrated temperature"][i]} — research only</option>)}</Select></label>}
      {full && (!draft.edition || draft.edition === "1991") && <label className="grid gap-2">1991 research protocol<Select className={control} value={draft.durationResearch ? "exposure" : "legacy"} onChange={e => change({ ...draft, durationResearch: e.target.value === "exposure" }, true)}><option value="legacy">Existing duration exclusion</option><option value="exposure">80-minute exposure research — evidence blocked</option></Select><span>No fitted parameters or validated accuracy. O/D/F availability does not establish duration compatibility.</span></label>}
      {full && <label className="grid gap-2">Historical results<Select disabled={research} className={control} value={draft.recovery ? "recovered" : "original"} onChange={e => change({ ...draft, recovery: e.target.value === "recovered" }, true)}><option value="original">Original pinned results</option><option value="recovered">Reviewed recovery additions v1</option></Select><span className="text-sm text-zinc-300">Recovery rebuilds historical ratings from verified additional results. Publication availability remains unverified. The five-input model also requires Star Power/Clutch evidence.</span></label>}
      <label className="grid gap-2">Evaluation mode<Select className={control} value={draft.mode} onChange={e => change({ ...draft, mode: e.target.value })}><option value="strict_historical">Strict historical evaluation</option>{research ? <option value="retrospective_replay">Retrospective temporal replay — research only</option> : <option value="retrospective_assumptions">Retrospective assumption-based evaluation</option>}</Select></label>
      {full && <label className="grid gap-2">World Cup edition<Select className={control} value={draft.edition ?? ""} onChange={e => change({ ...draft, edition: e.target.value, durationResearch: false, offset: "0", limit: String(e.target.value ? editionCounts[Number(e.target.value)] : 348) }, true)}><option value="">All nine editions — 348 matches</option>{Object.keys(editionCounts).map(year => <option key={year} value={year}>{year} — {editionCounts[Number(year)]} matches · {year === "1991" ? "80 minutes (model blocked)" : "90 minutes"}</option>)}</Select></label>}
      <label className="grid gap-2">Match offset<Input className={control} type="number" min={0} max={347} step={1} value={draft.offset} onChange={e => change({ ...draft, offset: e.target.value }, true)} /></label>
      <label className="grid gap-2">Evaluation limit<Input className={control} type="number" min={1} max={full ? 348 : 16} step={1} value={draft.limit} onChange={e => change({ ...draft, limit: e.target.value }, true)} /></label>
    </div>
    <p className="mt-3">{draft.mode === "retrospective_replay" ? "Research-only retrospective temporal replay uses pinned historical O/D/F inputs. Source publication timing is unverified; these are not genuine historical forecasts." : retrospective ? "Retrospective assumption-based evaluation uses your hypothetical Star Power and Clutch values. It is not genuine historical forecasting evidence." : "Strict historical evaluation requires evidence-backed historical inputs, source availability, and compatible regulation outcomes."}</p>
    <p className="mt-2 text-sm text-zinc-300">{full ? "Edition-specific regulation: 1991 = 80 minutes (scoring blocked); 1995–2023 = 90 minutes. Numerical metrics cover only eligible 90-minute cases." : "Pregame regulation horizon: 90 minutes, excluding extra time and shootouts."} Cutoff: previous calendar day. Model: {draft.predictionModel ?? productionModel}. Ratings: international-recorded-score-poisson-v1.</p>
    <p className="mt-2 text-sm text-zinc-300">Counts and metrics cover only the selected page. Start with one match; use offset and limit to inspect more. Combine pages only within the same model, horizon, mode and source versions, weighted by eligible sample size.</p>
    {retrospective && <div className="mt-5 space-y-4">
      <label className="grid gap-2">Assumption package name<Input className={control} maxLength={80} value={draft.packageId} onChange={e => change({ ...draft, packageId: e.target.value })} /></label>
      <Button type="button" className={button} disabled={loading} onClick={() => void run(true)}>Load cohort for assumptions</Button>
      {full && <div className="space-y-3"><label className="grid gap-2">Versioned assumption package JSON<Textarea className={control} rows={5} value={assumptionJson} onChange={e => setAssumptionJson(e.target.value)} /></label><p>Paste an object containing assumption_package_id and an assumptions array. Every entry must declare match_key, team_id, star_power and clutch. Values apply only to the selected cohort; none are generated automatically.</p><Button type="button" className={button} disabled={loading} onClick={applyAssumptionPackage}>Apply explicit assumption package</Button></div>}
      <p>Loading reads eligibility and participant identities. Enter both ratings explicitly for each team and match. Blank values are missing; zero is valid. In the pilot and full evidence package, incomplete participant assumptions exclude that match. Reloading clears entered ratings.</p>
      {cohort?.length === 0 && <p>No candidate matches on this page. Change the offset.</p>}
      {cohort?.map(c => <fieldset key={c.match_key} className="rounded-xl border border-white/20 p-4">
        <legend>Match #{c.match_id} · {c.match_date} · {teamName(c.home_team_id)} vs {teamName(c.away_team_id)}</legend>
        {draft.assumptions.map((a, index) => a.match_key !== c.match_key ? null : <div key={a.team_id} className="mt-3 grid gap-3 sm:grid-cols-2">
          {(["star_power", "clutch"] as const).map(field => <label key={field} className="grid gap-2">{`Match ${c.match_id} ${teamName(a.team_id)} ${field === "star_power" ? "Star Power" : "Clutch"}`}<Input className={control} type="number" min={0} max={100} step="any" value={a[field]} onChange={e => change({ ...draft, assumptions: draft.assumptions.map((old, i) => i === index ? { ...old, [field]: e.target.value } : old) })} /></label>)}
        </div>)}
      </fieldset>)}
    </div>}
    <div className="mt-5"><Button type="button" className={button} disabled={loading} onClick={() => void run(Boolean(error) && operation === "inspect")}>{loading ? "Evaluating…" : error ? "Retry evaluation" : "Run evaluation"}</Button></div>
    {loading && <Feedback role="status" className="mt-3">Reading historical evidence and evaluating the selected page…</Feedback>}
    {error && <Feedback role="alert" className="mt-3 rounded-xl border border-red-400/30 p-4 text-red-200">{error}</Feedback>}
    {catalogError && <p className="mt-3">Team names are unavailable. Results retain the backend&apos;s catalog team IDs.</p>}
    {!result && !loading && !error && <p className="mt-4 text-zinc-300">No evaluation results yet. Submit a configuration to inspect actual evidence coverage.</p>}
    <BacktestingResults {...controller} />
  </section>;
}
