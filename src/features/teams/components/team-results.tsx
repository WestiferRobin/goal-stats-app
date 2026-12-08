"use client";
import { SectionNavigation } from "@/components/ui/section-navigation";
import { FeatureWorkspace, WorkspacePanel } from "@/components/layout/feature-workspace";
import { Feedback } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import type { TeamsViewController } from "../hooks/use-teams";
import { AdvantageCard, ComparisonRow, HistoryCard, MatchList, TeamCard } from "./team-comparison";
import { useSessionUser } from "@/features/auth/api/session-state";
import TeamSummaryCard from "./team-summary";

type Props = Pick<TeamsViewController, "insights" | "insightsLoading" | "insightsError" | "pageSize" | "historyOffset" | "setHistoryOffset" | "insightsRefresh" | "setInsightsRefresh" | "resetInsights" | "team1" | "team2" | "displayValue">;
export function TeamResults({
  insights,
  insightsLoading,
  insightsError,
  pageSize,
  historyOffset,
  setHistoryOffset,
  setInsightsRefresh,
  resetInsights,
  team1,
  team2,
  displayValue,
}: Props) {
  const user = useSessionUser();
  if (!team1 || !team2) return null;
  if (!user) return <SectionNavigation label="Teams sections" sections={[
    {id: "comparison", label: "Comparison", content: <FeatureWorkspace label="Team comparison"><div className="team-comparison-workspace">
      <WorkspacePanel label={`${team1.name} preview`}><h2>{team1.name}</h2><p>Historical World Cup team</p></WorkspacePanel>
      <WorkspacePanel label="Team comparison preview"><h2>Team Comparison</h2><p>Detailed ratings and comparisons appear here after authentication.</p></WorkspacePanel>
      <WorkspacePanel label={`${team2.name} preview`}><h2>{team2.name}</h2><p>Historical World Cup team</p></WorkspacePanel>
    </div></FeatureWorkspace>},
    {id: "profiles", label: "Profiles & provenance", content: <WorkspacePanel label="Profiles preview"><h2>Profiles &amp; provenance</h2><p>No protected details loaded.</p></WorkspacePanel>},
    {id: "history", label: "Head-to-head & history", content: <WorkspacePanel label="History preview"><h2>Head-to-head &amp; history</h2><p>No protected history loaded.</p></WorkspacePanel>},
  ]}/>;
  const profile=(team: typeof team1)=><WorkspacePanel label={`${team.name} comparison profile`}><h2>{team.name}</h2><p className="compact-ranking">FIFA rank {team.fifa_rank == null ? "Unavailable" : `#${team.fifa_rank}`}</p><p>{displayValue(team.fifa_points)} points</p><TeamSummaryCard key={team.team_id} team={team}/></WorkspacePanel>;
  return <SectionNavigation label="Teams sections" sections={[
   {id:"comparison",label:"Comparison",content:<FeatureWorkspace label="Team comparison"><div className="team-comparison-workspace">{profile(team1)}<div className="rating-comparison"><section className="analysis-panel mt-8 rounded-2xl border border-white/10 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">
                Side-by-Side
              </p>

              <h2 className="mt-2 text-2xl font-semibold">
                Team Comparison
              </h2>
            </div>

            <div className="rounded-xl border border-pink-400/20 bg-pink-500/10 px-4 py-2 text-sm text-pink-200">
              {team1.name} vs {team2.name}
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-xl border border-white/10">
            <ComparisonRow
              label="FIFA Rank"
              team1Value={
                team1.fifa_rank !== null &&
                  team1.fifa_rank !== undefined
                  ? `#${team1.fifa_rank}`
                  : "Unavailable"
              }
              team2Value={
                team2.fifa_rank !== null &&
                  team2.fifa_rank !== undefined
                  ? `#${team2.fifa_rank}`
                  : "Unavailable"
              }
            />

            <ComparisonRow
              label="FIFA Points"
              team1Value={displayValue(
                team1.fifa_points
              )}
              team2Value={displayValue(
                team2.fifa_points
              )}
            />

            <ComparisonRow
              label="Offense"
              team1Value={displayValue(
                team1.offense
              )}
              team2Value={displayValue(
                team2.offense
              )}
            />

            <ComparisonRow
              label="Defense"
              team1Value={displayValue(
                team1.defense
              )}
              team2Value={displayValue(
                team2.defense
              )}
            />

            <ComparisonRow
              label="Form"
              team1Value={displayValue(
                team1.form
              )}
              team2Value={displayValue(
                team2.form
              )}
            />

          </div>
        </section><section className="analysis-panel mt-8 rounded-2xl border border-white/10 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">
            Comparison Summary
          </p>

          <h2 className="mt-2 text-2xl font-semibold">
            Rating Advantages
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            These comparisons use the ratings
            returned by the Goal Stats backend.
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <AdvantageCard
              label="Offense"
              team1={team1}
              team2={team2}
              field="offense"
            />

            <AdvantageCard
              label="Defense"
              team1={team1}
              team2={team2}
              field="defense"
            />

            <AdvantageCard
              label="Form"
              team1={team1}
              team2={team2}
              field="form"
            />

          </div>
        </section></div>{profile(team2)}</div><p className="workspace-note">Experimental ratings are relative cohort scores, not calibrated forecasts. Historical totals cover imported records independently of history pagination; final scores include extra time and exclude shootouts. Full sources and dates are available in Profiles &amp; provenance.</p></FeatureWorkspace>},
   {id:"profiles",label:"Profiles & provenance",content:<FeatureWorkspace label="Profiles and provenance"><section className="mt-8 grid gap-6 lg:grid-cols-2">
          <TeamCard
            team={team1}
            displayValue={displayValue}
          />

          <TeamCard
            team={team2}
            displayValue={displayValue}
          />
        </section></FeatureWorkspace>},
   {id:"history",label:"Head-to-head & history",content:<FeatureWorkspace label="Team histories"><WorkspacePanel label="Head-to-head and individual histories" scroll><section className="analysis-panel mt-8 rounded-2xl border border-white/10 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">
                Match History
              </p>

              <h2 className="mt-2 text-2xl font-semibold">
                Head-to-Head
              </h2>
            </div>

            <Button
              type="button"
              onClick={() => { resetInsights(); setInsightsRefresh(value => value + 1); }}
              disabled={insightsLoading}
              className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold transition hover:bg-white/10 disabled:opacity-50"
            >
              {insightsLoading
                ? "Loading..."
                : "Refresh"}
            </Button>
          </div>

          {insightsLoading && (
            <Feedback role="status" className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4 text-zinc-400">
              Loading match history...
            </Feedback>
          )}

          {insightsError && (
            <Feedback role="alert" className="mt-5 rounded-xl border border-red-400/30 bg-red-500/20 p-4 text-red-200">
              {insightsError}
            </Feedback>
          )}

          {!insightsLoading &&
            !insightsError &&
            insights && (
              <>
                {insights.source && (
                  <p className="mt-4 text-sm text-zinc-400">
                    Approved historical results, oldest first. Final scores include extra time and exclude shootouts.
                  </p>
                )}

                <div className="mt-5">
                  <MatchList
                    matches={
                      insights.head_to_head ??
                      []
                    }
                    emptyMessage={historyOffset ? "No head-to-head matches on this page. Use Previous history page to see earlier records." : `No imported head-to-head matches are available for ${team1.name} and ${team2.name}.`}
                  />
                </div>
              </>
            )}
        </section><section className="mt-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">
              Imported Results
            </p>

            <h2 className="mt-2 text-2xl font-semibold">
              Team History
            </h2>

            <p className="mt-2 text-sm text-zinc-400">
              Previous imported matches available
              to the Goal Stats backend.
            </p>
          </div>

          <nav aria-label="Comparison history pages" className="mt-5 flex flex-wrap items-center gap-4">
            <Button type="button" disabled={insightsLoading || historyOffset === 0} onClick={() => { resetInsights(); setHistoryOffset(value => Math.max(0, value - pageSize)); }} className="rounded-lg border border-white/20 px-4 py-2 disabled:opacity-50">Previous history page</Button>
            <span>History page {historyOffset / pageSize + 1} · Up to {pageSize} records per list, oldest first</span>
            <Button type="button" disabled={insightsLoading || !!insightsError || !insights || ![insights.head_to_head, insights.team1_history, insights.team2_history].some(rows => rows.length === pageSize)} onClick={() => { resetInsights(); setHistoryOffset(value => value + pageSize); }} className="rounded-lg border border-white/20 px-4 py-2 disabled:opacity-50">Next history page</Button>
          </nav>
          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            <HistoryCard
              teamName={team1.name}
              matches={
                insights?.team1_history ?? []
              }
              loading={insightsLoading || (!insights && !insightsError)}
              failed={Boolean(insightsError)}
              offset={historyOffset}
            />

            <HistoryCard
              teamName={team2.name}
              matches={
                insights?.team2_history ?? []
              }
              loading={insightsLoading || (!insights && !insightsError)}
              failed={Boolean(insightsError)}
              offset={historyOffset}
            />
          </div>
        </section></WorkspacePanel></FeatureWorkspace>}
  ]}/>;
}
