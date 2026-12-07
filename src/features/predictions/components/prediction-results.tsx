"use client";
import { Feedback } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { PercentageBar } from "@/components/ui/percentage-bar";
import { SectionNavigation } from "@/components/ui/section-navigation";
import { FeatureWorkspace, WorkspacePanel } from "@/components/layout/feature-workspace";
import { strengthFields } from "@/lib/football";
import { formatSavedDate } from "@/lib/format/date";
import Link from "next/link";
import type { PredictionsViewController } from "../hooks/use-predictions";
import { MetricCard, TeamStateCard } from "./prediction-cards";
import { SavedPredictionHistory } from "./saved-prediction-history";

type Props = Pick<PredictionsViewController, "authenticated" | "result" | "history" | "error" | "historyError" | "saveMessage" | "saving" | "loadingHistory" | "scenarioId" | "historyOffset" | "uncertain" | "loadHistory" | "percentFraction" | "percentValue" | "saveSnapshot" | "loadSnapshot"> & { prediction: import("@/lib/football").PredictionPresentation; scenario: import("@/lib/football").ScenarioDisplay; historyPagination: React.ReactNode; discovery: React.ReactNode };
export function PredictionResults(controller: Props) {
 const {authenticated,result,error,saveMessage,saving,loadingHistory,scenarioId,uncertain,loadHistory,percentFraction,percentValue,saveSnapshot,prediction,scenario,historyPagination,discovery}=controller;
 if(!result)return null;
 const context=<>
  <WorkspacePanel label="Prediction snapshot"><h2>{result.saved?"Saved snapshot":"Unsaved preview"}</h2><p className="workspace-chip">{result.saved?`SAVED · #${result.saved.prediction_id}`:"UNSAVED HYPOTHETICAL PREVIEW"}</p><p>{result.saved&&formatSavedDate(result.saved.generated_at)}</p><p>{result.saved?.model_version??prediction.model}</p>
  {!authenticated && <p><Link href="/login">Log in to save this preview</Link></p>}
  <Button type="button" variant="primary" onClick={saveSnapshot} disabled={!authenticated||saving||!!uncertain}>{saving?"Saving...":scenarioId?"Generate another saved prediction":"Save new scenario and prediction"}</Button>
  <Button type="button" onClick={()=>void loadHistory()} disabled={loadingHistory}>{loadingHistory?"Loading History...":"Reload History"}</Button>
  <p className="small-copy">Saving creates a scenario, then generates a prediction in a separate request. Further generation uses the current saved scenario. Review records before retrying an uncertain save.</p></WorkspacePanel>
  {prediction.top_scorelines&&prediction.top_scorelines.length>0&&<WorkspacePanel label="Top scorelines"><h2>Top Scorelines</h2><div className="scoreline-list">{prediction.top_scorelines.map((row,index)=><div key={`${row.team1_goals}-${row.team2_goals}-${index}`}><span>{prediction.team1} {row.team1_goals} – {row.team2_goals} {prediction.team2}</span><strong>{percentFraction(row.probability)}</strong></div>)}</div></WorkspacePanel>}
  {prediction.confidence&&<div className="workspace-note"><h2>Prediction Confidence</h2><p>{prediction.confidence.label} · <strong>{percentValue(prediction.confidence.percent)}</strong>. A heuristic signal, not measured prediction accuracy. Full assumptions and limitations remain in Inputs &amp; reasoning.</p></div>}
 </>;
 return <div className="data-workspace predictions-workspace">
  <header className="data-heading"><p className="information-eyebrow">Prediction workspace</p><h1>{prediction.team1} <span>vs</span> {prediction.team2}</h1><p>{result.saved?`Saved prediction #${result.saved.prediction_id} · ${formatSavedDate(result.saved.generated_at)}`:`Unsaved hypothetical preview · ${prediction.model}`} · {scenarioId?`Scenario #${scenarioId} · `:""}<span>Minute {scenario.minute}{scenario.extra_minute?`+${scenario.extra_minute}`:""}{scenario.status?` · ${scenario.status}`:""}</span> · Current score {scenario.team1_stats.goals}–{scenario.team2_stats.goals}</p><div className="data-heading-actions"><Link href={scenarioId?`/matches?scenario_id=${scenarioId}`:"/matches?preview=1"}>Edit Match Scenario</Link><Link className="goalstats-primary" href={result.saved?`/analytics?prediction_id=${result.saved.prediction_id}`:"/analytics"}>View Analytics →</Link></div></header>
  {saving&&<Feedback>Saving prediction...</Feedback>}{saveMessage&&<Feedback>{saveMessage}</Feedback>}{error&&<Feedback role="alert">{error}</Feedback>}
  <SectionNavigation label="Prediction sections" sections={[
   {id:"overview",label:"Overview",content:<FeatureWorkspace label="Prediction overview" sidebar={context}>
    <WorkspacePanel label="Outcome probabilities"><h2>Win Probabilities</h2><div className="metrics-three"><MetricCard label={`${prediction.team1} Win`} value={percentFraction(prediction.probabilities.team1)}/><MetricCard label="Draw" value={percentFraction(prediction.probabilities.draw)}/><MetricCard label={`${prediction.team2} Win`} value={percentFraction(prediction.probabilities.team2)}/></div><div className="outcome-bar" aria-hidden="true"><PercentageBar value={prediction.probabilities.team1*100}/><PercentageBar value={prediction.probabilities.draw*100}/><PercentageBar value={prediction.probabilities.team2*100}/></div></WorkspacePanel>
    <div className="metrics-two">{prediction.expected_goals_remaining&&<WorkspacePanel label="Expected goals remaining"><h2>Expected Goals Remaining</h2><div className="metrics-two"><MetricCard label={prediction.team1} value={prediction.expected_goals_remaining.team1.toFixed(2)}/><MetricCard label={prediction.team2} value={prediction.expected_goals_remaining.team2.toFixed(2)}/></div></WorkspacePanel>}
    {prediction.most_likely_score&&<WorkspacePanel label="Most likely score"><h2>Most Likely Score</h2><p className="predicted-score">{prediction.team1} <strong>{prediction.most_likely_score[0]} – {prediction.most_likely_score[1]}</strong> {prediction.team2}</p><p className="small-copy">{scenario.minute >= 90 ? "This estimate summarizes the supplied current score." : "At the nominal 90-minute horizon"}</p></WorkspacePanel>}</div>
    {(prediction.momentum_percent||prediction.advancement)&&<WorkspacePanel label="Model signals"><h2>Model signals</h2><div className="metrics-two">{prediction.momentum_percent&&<div><h3>Match Momentum</h3><p>{prediction.team1} <strong>{percentValue(prediction.momentum_percent.team1)}</strong> · {prediction.team2} <strong>{percentValue(prediction.momentum_percent.team2)}</strong></p><div className="signal-bar" aria-hidden="true"><PercentageBar value={prediction.momentum_percent.team1}/></div></div>}{prediction.advancement&&<div><h3>Advancement Probability</h3><p>{prediction.team1} <strong>{percentFraction(prediction.advancement.team1)}</strong> · {prediction.team2} <strong>{percentFraction(prediction.advancement.team2)}</strong></p><div className="signal-bar" aria-hidden="true"><PercentageBar value={prediction.advancement.team1*100}/></div></div>}</div><p className="small-copy">Model estimates for this hypothetical state; not live match measurements.</p></WorkspacePanel>}
   </FeatureWorkspace>},
   {id:"inputs",label:"Inputs & reasoning",content:<FeatureWorkspace label="Prediction inputs and reasoning"><WorkspacePanel label="Immutable inputs and reasoning" scroll>
    <h2>Match State</h2><div className="metrics-two"><TeamStateCard name={prediction.team1} stats={scenario.team1_stats}/><TeamStateCard name={prediction.team2} stats={scenario.team2_stats}/></div>
    <details><summary>Hypothetical strength assumptions</summary>{(["team1","team2"] as const).map(side=><p key={side}>{scenario[side]}: {strengthFields.map(f=>`${f.replace("_"," ")} ${scenario.input[`${side}_${f}`]}`).join(" · ")}</p>)}</details>
    {prediction.reasoning&&prediction.reasoning.length>0&&<section><h2>Prediction Reasoning</h2><ul>{prediction.reasoning.map((reason,i)=><li key={i}>{reason}</li>)}</ul></section>}
    {prediction.events&&prediction.events.length>0&&<section><h2>Event Timeline</h2>{prediction.events.map((event,i)=><div key={i}><p>{event.minute}′ · {event.team}</p><p>{event.type}{event.detail?` — ${event.detail}`:""}</p></div>)}</section>}
   </WorkspacePanel></FeatureWorkspace>},
   {id:"history",label:"Saved scenarios & history",content:<FeatureWorkspace label="Saved predictions and scenarios"><SavedPredictionHistory {...controller} historyPagination={historyPagination}/>{discovery}</FeatureWorkspace>}
  ]}/>
 </div>;
}
