"use client";
import { getTeamInsights, getTeams } from "@/features/teams/api/teams-api";
import { parseInsights, parseTeams, type InsightsResponse, type Team } from "@/lib/football";
import React from "react";
import { useSessionUser } from "@/features/auth/api/session-state";

export function useTeams() {
  const user = useSessionUser();
  const [teams, setTeams] = React.useState<Team[]>([]);

  const [team1Id, setTeam1Id] = React.useState<number | "">("");
  const [team2Id, setTeam2Id] = React.useState<number | "">("");

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const [insights, setInsights] =
    React.useState<InsightsResponse | null>(null);

  const [insightsLoading, setInsightsLoading] =
    React.useState(false);

  const [insightsError, setInsightsError] =
    React.useState("");

  const [catalogRefresh, setCatalogRefresh] = React.useState(0);

  React.useEffect(() => {
    const controller = new AbortController();
    async function loadTeams() {
      setLoading(true); setError("");
      try {
        const response = await getTeams({ signal: controller.signal });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.detail || "Unable to load team data."
          );
        }

        if (!Array.isArray(data)) {
          throw new Error(
            "Team data returned an invalid response."
          );
        }

        const loadedTeams = parseTeams(data);
        if (controller.signal.aborted) return;

        setTeams(loadedTeams);

        if (loadedTeams.length >= 2) {
          setTeam1Id(previous => previous || loadedTeams[0].team_id);
          setTeam2Id(previous => previous || loadedTeams[1].team_id);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        // Expected request failures are rendered below; do not duplicate them as a dev overlay error.

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load team data."
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadTeams();
    return () => controller.abort();
  }, [catalogRefresh]);

  const pageSize = 50;
  const [historyOffset, setHistoryOffset] = React.useState(0);
  const [insightsRefresh, setInsightsRefresh] = React.useState(0);
  function resetInsights() { setInsights(null); setInsightsError(""); setInsightsLoading(true); }
  React.useEffect(() => {
    const controller = new AbortController();
    async function loadInsights() {
      if (!user || !team1Id || !team2Id || team1Id === team2Id) return;
      resetInsights();
      try {
        const params = new URLSearchParams({ team1_id: String(team1Id), team2_id: String(team2Id), limit: String(pageSize), offset: String(historyOffset) });
        const response = await getTeamInsights(params, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data?.detail || "Unable to load team insights.");
        const result = parseInsights(data);
        if (result.team1_id !== team1Id || result.team2_id !== team2Id || result.limit !== pageSize || result.offset !== historyOffset) throw new Error("Invalid comparison response.");
        if (!controller.signal.aborted) setInsights(result);
      } catch (err) {
        if (!controller.signal.aborted) setInsightsError(err instanceof Error ? err.message : "Unable to load team insights.");
      } finally { if (!controller.signal.aborted) setInsightsLoading(false); }
    }
    void loadInsights();
    return () => controller.abort();
  }, [user, team1Id, team2Id, insightsRefresh, historyOffset]);

  const team1 =
    teams.find((team) => team.team_id === team1Id) ?? null;

  const team2 =
    teams.find((team) => team.team_id === team2Id) ?? null;

  function displayValue(
    value: number | null | undefined
  ) {
    if (value === null || value === undefined) {
      return "Unavailable";
    }

    return String(value);
  }

  return {
    retryTeams: () => { if (!loading) setCatalogRefresh(value => value + 1); },
    teams,
    team1Id,
    setTeam1Id,
    team2Id,
    setTeam2Id,
    loading,
    error,
    insights,
    insightsLoading,
    insightsError,
    pageSize,
    historyOffset,
    setHistoryOffset,
    insightsRefresh,
    setInsightsRefresh,
    resetInsights,
    team1,
    team2,
    displayValue,
  };
}
export type TeamsViewController = ReturnType<typeof useTeams>;
