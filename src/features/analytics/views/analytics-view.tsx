"use client";

import type { ReactNode } from "react";
import { MatchAnalytics } from "../components/match-analytics";
import { PageLayout } from "@/components/layout/page-layout";
import { WorkspacePanel } from "@/components/layout/feature-workspace";
import { SectionNavigation } from "@/components/ui/section-navigation";
import BacktestingPanel from "../components/backtesting-panel";
import TournamentPanel from "../components/tournament-panel";

export default function AnalyticsView({
  accountControls,
}: {
  accountControls?: ReactNode;
} = {}) {
  return (
    <PageLayout
      currentPath="/analytics"
      variant="analysis"
      accountControls={accountControls}
  heading={<header className="data-heading">
          <p className="information-eyebrow">Analytics workspace</p>
          <h1>Explore the shape of a match</h1>
          <p>
            Saved hypothetical revisions, tournament simulations and
            research diagnostics.
          </p>
        </header>}
    >
      <div className="data-workspace analytics-workspace">


        <SectionNavigation
          label="Analytics workflows"
          sections={[
            {
              id: "match",
              label: "Match analysis",
              content: <MatchAnalytics />,
            },
            {
              id: "tournament",
              label: "Tournament simulation",
              content: (
                <WorkspacePanel
                  label="Tournament simulation workspace"
                  scroll
                >
                  <TournamentPanel />
                </WorkspacePanel>
              ),
            },
            {
              id: "backtesting",
              label: "Backtesting",
              content: (
                <WorkspacePanel label="Backtesting workspace" scroll>
                  <BacktestingPanel />
                </WorkspacePanel>
              ),
            },
          ]}
        />
      </div>
    </PageLayout>
  );
}