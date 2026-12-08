"use client";
import type { ReactNode } from "react";
import { Feedback } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { SectionNavigation } from "@/components/ui/section-navigation";
import { FeatureWorkspace, WorkspacePanel } from "@/components/layout/feature-workspace";
import { useMatches } from "../hooks/use-matches";
import { HistoricalMatches } from "../components/historical-matches";
import { PreviewSummary } from "../components/preview-summary";
import { ScenarioForm } from "../components/scenario-form";
import { PageLayout } from "@/components/layout/page-layout";
import Link from "next/link";

export default function MatchesView({
    accountControls,
  }: {
    accountControls?: ReactNode;
  } = {}) {
 const controller=useMatches();
 const {savedScenario,scenarioLoading,scenarioError,scenarioMessage,patchUncertain,team1,team2,team1Id,team2Id,minute,team1Score,team2Score,team1Possession,team2Possession,strengths,catalogError,catalogLoading,retryTeams}=controller;
 const value=(n:number)=>Number.isFinite(n)?n:"—";
 const context=<><WorkspacePanel label="Your matchup"><h2>Your matchup</h2><div className="matchup-score"><span>{team1||"Team 1"}</span><strong>{value(team1Score)} : {value(team2Score)}</strong><span>{team2||"Team 2"}</span></div><p className="workspace-chip">{value(minute)}′ · HYPOTHETICAL MATCH</p></WorkspacePanel><WorkspacePanel label="Before you preview"><h2>Before you preview</h2><p>All strengths and match statistics are your hypothetical inputs.</p><dl className="context-facts"><div><dt>Possession total</dt><dd>{Number.isFinite(team1Possession+team2Possession)?`${team1Possession+team2Possession}%`:"Incomplete"}</dd></div><div><dt>Teams selected</dt><dd>{team1Id&&team2Id&&team1Id!==team2Id?"2 different teams":"Select 2 different teams"}</dd></div><div><dt>Strength assumptions</dt><dd>{Object.values(strengths).filter(v=>v.trim()!=="").length} entered</dd></div></dl></WorkspacePanel><p className="workspace-note">Historical browsing is separate from this scenario. It never overwrites your inputs. Saved scenarios retain explicit update and recovery controls.</p></>;
 return <PageLayout
  currentPath="/matches"
  variant="matches"
  accountControls={accountControls}
  heading={<header className="data-heading"><p className="information-eyebrow">Match workspace</p><h1>Build Your Match Scenario</h1><p>Choose two teams, define the match state and generate a hypothetical preview.</p></header>}
><div className="data-workspace matches-workspace"><span className="workspace-chip">{savedScenario?`SAVED SCENARIO #${savedScenario.scenario_id}`:"UNSAVED SCENARIO"}</span>

  {scenarioLoading&&<Feedback>Loading saved inputs...</Feedback>}{scenarioError&&<Feedback role="alert">{scenarioError}</Feedback>}{scenarioMessage&&<Feedback>{scenarioMessage}</Feedback>}
  {catalogLoading&&<Feedback>Loading teams...</Feedback>}{catalogError&&<><Feedback role="alert">{catalogError}</Feedback><Button disabled={catalogLoading} onClick={retryTeams}>Retry teams</Button></>}
  {savedScenario&&<p className="workspace-note">Editing scenario #{savedScenario.scenario_id}. Team and strength changes require a new scenario. <Link href={`/predictions?scenario_id=${savedScenario.scenario_id}`}>Open saved predictions</Link>{patchUncertain&&<a href={`/matches?scenario_id=${savedScenario.scenario_id}`}>Reopen saved scenario to inspect update</a>}</p>}
  <SectionNavigation label="Matches sections" sections={[
   {id:"builder",label:"Build scenario",content:<FeatureWorkspace label="Scenario builder" sidebar={context}><WorkspacePanel label="Scenario inputs"><ScenarioForm {...controller}/></WorkspacePanel><PreviewSummary {...controller}/></FeatureWorkspace>},
   {id:"history",label:"Historical results",content:<FeatureWorkspace label="Historical results"><HistoricalMatches {...controller}/></FeatureWorkspace>},
  ]}/>
 </div></PageLayout>;
}
