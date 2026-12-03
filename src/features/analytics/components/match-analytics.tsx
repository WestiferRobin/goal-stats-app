"use client";
import { Feedback } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { PercentageBar } from "@/components/ui/percentage-bar";
import { Card } from "@/components/ui/card";
import { WorkspacePanel } from "@/components/layout/feature-workspace";
import { SectionNavigation } from "@/components/ui/section-navigation";
import { strengthFields } from "@/lib/football";
import Link from "next/link";
import { useMatchAnalytics } from "../hooks/use-match-analytics";
import { AnalyticsTeamCard, EmptyTrend, ExpectedGoalsHistory, formatDate, PossessionHistory, ProbabilityHistory, SnapshotRow, TrendPanel } from "./revision-charts";
export function MatchAnalytics() {
 const {current,history,loadingHistory,error,historyError,scenarioId,initialLoading,historyOffset,setHistoryOffset,pageSize,loadHistory}=useMatchAnalytics();
 if(!current)return <section className="analysis-panel mt-8 rounded-3xl border border-white/10 p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-pink-400">
          Analytics
        </p>

        <h2 className="mt-3 text-5xl font-bold">
          {initialLoading ? "Loading analytics..." : "No Match Loaded"}
        </h2>

        <p className="mt-4 max-w-2xl text-zinc-300">
          For match charts, create a match prediction first.
          Goal Stats will then use the current
          hypothetical scenario and its saved predictions to
          display model revisions.
        </p>

        {initialLoading && <Feedback>Loading analytics...</Feedback>}
        {error && (
          <Feedback role="alert" className="mt-5 rounded-xl border border-red-400/30 bg-red-500/20 p-4 text-red-200">
            {error}
          </Feedback>
        )}

        <Link
          href={scenarioId ? `/matches?scenario_id=${scenarioId}` : "/matches?preview=1"}
          className="mt-6 inline-block rounded-xl goalstats-primary px-6 py-3 font-semibold text-white transition"
        >
          Build a Match Scenario →
        </Link>
        <Link href={scenarioId ? `/predictions?scenario_id=${scenarioId}` : "/predictions"}>Browse saved predictions</Link>
      </section>;
 const {prediction,scenario}=current;
 // The API page is newest-first. Reverse this page only; do not sort by match minute.
 const chartHistory=[...history].reverse();
 const pagination=<nav aria-label="Prediction history pages" className="goalstats-pagination"><Button disabled={loadingHistory||historyOffset===0} onClick={()=>setHistoryOffset(value=>Math.max(0,value-pageSize))}>Previous predictions</Button><span>Prediction page {historyOffset/pageSize+1}</span><Button disabled={loadingHistory||!!historyError||history.length<pageSize} onClick={()=>setHistoryOffset(value=>value+pageSize)}>Next predictions</Button></nav>;
 const summary=<WorkspacePanel label="Selected prediction"><h2>Selected prediction</h2>{prediction.momentum_percent&&<><h3>Match Momentum</h3><p>{prediction.team1} <strong>{prediction.momentum_percent.team1.toFixed(1)}%</strong> · {prediction.team2} <strong>{prediction.momentum_percent.team2.toFixed(1)}%</strong></p><div className="signal-bar" aria-hidden="true"><PercentageBar value={prediction.momentum_percent.team1}/></div></>}<p>{current.saved?`Saved prediction #${current.saved.prediction_id} · ${formatDate(current.saved.generated_at)} · ${current.saved.model_version}`:`Unsaved hypothetical preview · ${prediction.model}`} · Minute {scenario.minute}{scenario.extra_minute?`+${scenario.extra_minute}`:""}{scenario.status?` · ${scenario.status}`:""}</p><Link href={scenarioId?`/matches?scenario_id=${scenarioId}`:"/matches?preview=1"}>Edit Match Scenario</Link><Link href={current.saved?`/predictions?prediction_id=${current.saved.prediction_id}`:"/predictions"}>Back to Prediction</Link></WorkspacePanel>;
 const overview=<WorkspacePanel label="Selected match"><h2>{prediction.team1} vs {prediction.team2}</h2><div className="metrics-three"><Card><p>Current Score</p><strong>{scenario.team1_stats.goals}–{scenario.team2_stats.goals}</strong><small>Minute {scenario.minute}</small></Card><Card><p>{prediction.team1} win</p><strong>{(prediction.probabilities.team1*100).toFixed(1)}%</strong><small>{current.saved?`Selected prediction #${current.saved.prediction_id}`:"Unsaved preview"}</small></Card><Card><p>Expected goals left</p><strong>{prediction.expected_goals_remaining?`${prediction.expected_goals_remaining.team1.toFixed(2)} / ${prediction.expected_goals_remaining.team2.toFixed(2)}`:"Unavailable"}</strong><small>{prediction.team1} / {prediction.team2}</small></Card></div></WorkspacePanel>;
 return <div className="match-analysis-workspace">{loadingHistory && <Feedback>Loading prediction history...</Feedback>}{historyError && <><Feedback role="alert">{historyError}</Feedback><Button type="button" disabled={loadingHistory} onClick={() => void loadHistory()}>Retry prediction history</Button></>}<SectionNavigation label="Explore this scenario" contentFooter={pagination} navigationTitle="Explore this scenario" orientation="vertical" navigationFooter={<>{summary}<p className="workspace-note">Saved Hypothetical Scenario Revisions — not live or historical match telemetry. History follows prediction generation time, which need not follow match-minute order.</p></>} sections={[
 {id:"probability",label:"Probability history",content:<>{overview}<section className="analysis-panel mt-8 rounded-2xl border border-white/10 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">
                  Saved Predictions
                </p>

                <h2 className="mt-2 text-2xl font-semibold">
                  Probability History
                </h2>

                <p className="mt-2 text-sm text-zinc-400">
                  Compare win and draw probabilities across saved hypothetical revisions, ordered by generation time.
                </p>
              </div>

              <Button
                type="button"
                onClick={() =>
                  void loadHistory()
                }
                disabled={loadingHistory}
                className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold transition hover:bg-white/10 disabled:opacity-50"
              >
                {loadingHistory
                  ? "Loading..."
                  : "Refresh"}
              </Button>
            </div>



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

            {chartHistory.length > 0 && (
              <div className="mt-6">
                <ProbabilityHistory
                  history={chartHistory}
                  team1={scenario.team1}
                  team2={scenario.team2}
                />
              </div>
            )}
          </section></>},
 {id:"possession",label:"Possession history",content:<WorkspacePanel label="Possession revisions" scroll><TrendPanel
              eyebrow="Match Trend"
              title="Possession History"
              description="Possession assumptions across saved hypothetical revisions."
            >
              {chartHistory.length > 0 ? (
                <PossessionHistory
                  history={chartHistory}
                  team1={scenario.team1}
                  team2={scenario.team2}
                />
              ) : (
                <EmptyTrend />
              )}
            </TrendPanel></WorkspacePanel>},
 {id:"goals",label:"Expected goals remaining",content:<WorkspacePanel label="Expected goal revisions" scroll><TrendPanel
              eyebrow="Model Trend"
              title="Expected Goals Remaining"
              description="Model-estimated remaining goals across saved hypothetical predictions."
            >
              {chartHistory.length > 0 ? (
                <ExpectedGoalsHistory
                  history={chartHistory}
                  team1={scenario.team1}
                  team2={scenario.team2}
                />
              ) : (
                <EmptyTrend />
              )}
            </TrendPanel></WorkspacePanel>},
 {id:"states",label:"Saved match states",content:<WorkspacePanel label="Saved match states" scroll><section className="analysis-panel mt-8 rounded-2xl border border-white/10 p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">
              Snapshot Timeline
            </p>

            <h2 className="mt-2 text-2xl font-semibold">
              Saved Match States
            </h2>

            <p className="mt-2 text-sm text-zinc-400">
              Each snapshot preserves hypothetical inputs and the prediction generated from them.
            </p>

            {history.length === 0 ? null : (
              <div className="mt-5 space-y-3">
                {history.map(
                  (snapshot) => (
                    <SnapshotRow
                      key={
                        snapshot.prediction_id
                      }
                      snapshot={snapshot}
                    />
                  )
                )}
              </div>
            )}
          </section></WorkspacePanel>},
 {id:"statistics",label:"Match statistics",content:<WorkspacePanel label="Selected match statistics" scroll><section className="analysis-panel mt-8 rounded-2xl border border-white/10 p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">
              Current Match Data
            </p>

            <h2 className="mt-2 text-2xl font-semibold">
              Match Statistics
            </h2>

            <p className="mt-2 text-sm text-zinc-400">
              Hypothetical match statistics used to generate the selected prediction.
            </p>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <AnalyticsTeamCard
                name={scenario.team1}
                stats={scenario.team1_stats}
              />

              <AnalyticsTeamCard
                name={scenario.team2}
                stats={scenario.team2_stats}
              />
            </div>
          </section></WorkspacePanel>},
 {id:"strengths",label:"Strength assumptions",content:<WorkspacePanel label="Strength assumptions"><h2>Hypothetical strength assumptions</h2><details><summary>Hypothetical strength assumptions</summary>{(["team1", "team2"] as const).map(side => <p key={side}>{current.scenario[side]}: {strengthFields.map(f => `${f.replace("_", " ")} ${current.scenario.input[`${side}_${f}`]}`).join(" · ")}</p>)}</details><p>Compare probabilities, possession assumptions, and expected goals across saved hypothetical states. Momentum is a model estimate for the selected prediction.</p></WorkspacePanel>},
 ]}/></div>;
}
