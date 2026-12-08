"use client";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import { useTeams } from "../hooks/use-teams";
import { TeamResults } from "../components/team-results";
import { TeamSelection } from "../components/team-selection";

import { PageLayout } from "@/components/layout/page-layout";

export default function TeamsView({
  accountControls,
}: {
  accountControls?: ReactNode;
} = {}) {
  const controller = useTeams();
  const { teams, loading, error } = controller;

  return (
    <PageLayout
  currentPath="/teams"
  variant="analysis"
  accountControls={accountControls}
  heading={<header className="data-heading"><p className="information-eyebrow">Team exploration</p><h1>Two teams. One clear comparison.</h1><p>Explore rankings, experimental ratings and imported Women’s World Cup history.</p></header>}
>

      <section className="data-workspace teams-workspace">

        <div className="relative z-10">

          {loading && (
            <Feedback role="status" className="mt-6">
              Loading teams...
            </Feedback>
          )}

          {error && (
            <Feedback role="alert" className="mt-6">
              {error}
            </Feedback>
          )}

          {error && <Button type="button" disabled={loading} onClick={controller.retryTeams}>Retry teams</Button>}
          {!loading && !error && teams.length < 2 && <Feedback role="status">
            {teams.length === 0 ? "No teams are available." : "Only one team is available."} Comparison requires at least two teams.
          </Feedback>}
          {!loading && !error && (
            <>
              <TeamSelection {...controller} />

              <TeamResults {...controller} />
            </>
          )}
        </div>
      </section>
    </PageLayout>
  );
}
