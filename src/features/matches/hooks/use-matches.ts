"use client";
import { isAuthenticated } from "@/features/auth/api/session-state";
import { getCompetitions, getMatches } from "@/features/matches/api/catalog";
import { getScenario, updateScenario as patchScenario } from "@/features/matches/api/scenarios";
import { previewPrediction } from "@/features/predictions/api/predictions-api";
import { getTeams } from "@/features/teams/api/teams-api";
import { parseCompetitions, parseMatches, parsePredictionOutput, parsePreviewSession, parseScenario, parseScenarioInput, parseTeams, previewInput, previewStorageKey, routeId, scenarioPatch, statFields, strengthFields, type Competition, type HistoryMatch, type PredictionOutput, type ScenarioInput, type ScenarioRecord, type StrengthKey, type Team } from "@/lib/football";
import { useRouter } from "next/navigation";
import React from "react";

export function useMatches() {
  const router = useRouter();
  const [strengths, setStrengths] = React.useState<Partial<Record<StrengthKey, string>>>({});
  const [savedScenario, setSavedScenario] = React.useState<ScenarioRecord | null>(null);
  const [scenarioLoading, setScenarioLoading] = React.useState(true);
  const [scenarioError, setScenarioError] = React.useState("");
  const [scenarioMessage, setScenarioMessage] = React.useState("");
  const [patchUncertain, setPatchUncertain] = React.useState(false);
  const submitting = React.useRef(false);
  const previewRequest = React.useRef<AbortController | null>(null);
  const [teams, setTeams] = React.useState<Team[]>([]);

  const [team1Id, setTeam1Id] = React.useState<number | "">("");
  const [team2Id, setTeam2Id] = React.useState<number | "">("");

  const [minute, setMinute] = React.useState(0);

  const [team1Score, setTeam1Score] = React.useState(0);
  const [team2Score, setTeam2Score] = React.useState(0);

  const [team1Possession, setTeam1Possession] = React.useState(50);
  const [team2Possession, setTeam2Possession] = React.useState(50);

  const [team1TotalShots, setTeam1TotalShots] = React.useState(0);
  const [team2TotalShots, setTeam2TotalShots] = React.useState(0);

  const [team1ShotsOnTarget, setTeam1ShotsOnTarget] = React.useState(0);
  const [team2ShotsOnTarget, setTeam2ShotsOnTarget] = React.useState(0);

  const [team1BigChances, setTeam1BigChances] = React.useState(0);
  const [team2BigChances, setTeam2BigChances] = React.useState(0);

  const [team1DefenderBlocks, setTeam1DefenderBlocks] = React.useState(0);
  const [team2DefenderBlocks, setTeam2DefenderBlocks] = React.useState(0);

  const [team1GoalkeeperSaves, setTeam1GoalkeeperSaves] =
    React.useState(0);
  const [team2GoalkeeperSaves, setTeam2GoalkeeperSaves] =
    React.useState(0);

  const [team1Corners, setTeam1Corners] = React.useState(0);
  const [team2Corners, setTeam2Corners] = React.useState(0);

  const [team1YellowCards, setTeam1YellowCards] = React.useState(0);
  const [team2YellowCards, setTeam2YellowCards] = React.useState(0);

  const [team1RedCards, setTeam1RedCards] = React.useState(0);
  const [team2RedCards, setTeam2RedCards] = React.useState(0);

  const [prediction, setPrediction] =
    React.useState<PredictionOutput | null>(null);

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const team1 = teams.find(team => team.team_id === team1Id)?.name ?? "";
  const team2 = teams.find(team => team.team_id === team2Id)?.name ?? "";
  const [competitions, setCompetitions] = React.useState<Competition[]>([]);
  const [catalogLoading, setCatalogLoading] = React.useState(true);
  const [catalogError, setCatalogError] = React.useState("");
  const [matches, setMatches] = React.useState<HistoryMatch[]>([]);
  const [matchesLoading, setMatchesLoading] = React.useState(true);
  const [matchesError, setMatchesError] = React.useState("");
  const [filters, setFilters] = React.useState({ competition: "", team: "", offset: 0 });
  const pageSize = 50;

  const [teamRefresh, setTeamRefresh] = React.useState(0);
  const [competitionRefresh, setCompetitionRefresh] = React.useState(0);
  const [matchesRefresh, setMatchesRefresh] = React.useState(0);
  const [competitionLoading, setCompetitionLoading] = React.useState(true);
  const [competitionError, setCompetitionError] = React.useState("");

  React.useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setCatalogLoading(true); setCatalogError("");
      try {
        const response = await getTeams({ signal: controller.signal });
        if (!response.ok) throw new Error("Unable to load teams.");
        const records = parseTeams(await response.json());
        if (!controller.signal.aborted) setTeams(records);
      } catch {
        if (!controller.signal.aborted) setCatalogError("Unable to load teams.");
      } finally { if (!controller.signal.aborted) setCatalogLoading(false); }
    }
    void load();
    return () => controller.abort();
  }, [teamRefresh]);

  React.useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setCompetitionLoading(true); setCompetitionError("");
      try {
        const response = await getCompetitions({ signal: controller.signal });
        if (!response.ok) throw new Error("Unable to load the historical catalog.");
        const records = parseCompetitions(await response.json());
        if (!controller.signal.aborted) setCompetitions(records);
      } catch {
        if (!controller.signal.aborted) setCompetitionError("Unable to load the historical catalog.");
      } finally { if (!controller.signal.aborted) setCompetitionLoading(false); }
    }
    void load();
    return () => controller.abort();
  }, [competitionRefresh]);

  React.useEffect(() => {
    const controller = new AbortController();
    async function loadMatches() {
      setMatchesLoading(true);
      setMatchesError("");
      setMatches([]);
      try {
        const params = new URLSearchParams({ limit: String(pageSize), offset: String(filters.offset) });
        if (filters.competition) params.set("competition_id", filters.competition);
        if (filters.team) params.set("team_id", filters.team);
        const response = await getMatches(params, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data?.detail || "Unable to load historical matches.");
        const records = parseMatches(data);
        if (!controller.signal.aborted) setMatches(records);
      } catch (err) {
        if (!controller.signal.aborted) setMatchesError(err instanceof Error ? err.message : "Unable to load historical matches.");
      } finally {
        if (!controller.signal.aborted) setMatchesLoading(false);
      }
    }
    void loadMatches();
    return () => controller.abort();
  }, [filters, matchesRefresh]);

  const restoreInputs = React.useCallback((input: ScenarioInput) => {
    setTeam1Id(input.team1_id); setTeam2Id(input.team2_id); setMinute(input.match_minute);
    setTeam1Score(input.team1_goals);
    setTeam1Possession(input.team1_possession);
    setTeam1TotalShots(input.team1_shots);
    setTeam1ShotsOnTarget(input.team1_shots_on_target);
    setTeam1BigChances(input.team1_big_chances);
    setTeam1DefenderBlocks(input.team1_defender_blocks);
    setTeam1GoalkeeperSaves(input.team1_goalkeeper_saves);
    setTeam1Corners(input.team1_corners);
    setTeam1YellowCards(input.team1_yellow_cards);
    setTeam1RedCards(input.team1_red_cards);
    setTeam2Score(input.team2_goals);
    setTeam2Possession(input.team2_possession);
    setTeam2TotalShots(input.team2_shots);
    setTeam2ShotsOnTarget(input.team2_shots_on_target);
    setTeam2BigChances(input.team2_big_chances);
    setTeam2DefenderBlocks(input.team2_defender_blocks);
    setTeam2GoalkeeperSaves(input.team2_goalkeeper_saves);
    setTeam2Corners(input.team2_corners);
    setTeam2YellowCards(input.team2_yellow_cards);
    setTeam2RedCards(input.team2_red_cards);
    setStrengths(Object.fromEntries((["team1", "team2"] as const).flatMap(side => strengthFields.map(f => [`${side}_${f}`, String(input[`${side}_${f}`])]))));
  }, []);
  React.useEffect(() => {
    const controller = new AbortController();
    async function reopen() {      
try {
        if (!isAuthenticated()) return;
        const params = new URLSearchParams(window.location.search), id = routeId(params.get("scenario_id"));
        if (id) { const response = await getScenario(id, { signal: controller.signal }); const data = await response.json(); if (!response.ok) throw new Error(data?.detail || "Unable to reopen scenario."); const record = parseScenario(data); if (record.scenario_id !== id) throw new Error("Invalid scenario identity."); if (controller.signal.aborted) return; restoreInputs(record); setSavedScenario(record); }
        else if (params.get("preview") === "1") { const stored = sessionStorage.getItem(previewStorageKey); if (!stored) throw new Error("No unsaved preview is available."); restoreInputs(parsePreviewSession(JSON.parse(stored)).input); }
      } catch (err) { if (!controller.signal.aborted) setScenarioError(err instanceof Error ? err.message : "Unable to reopen scenario."); } finally { if (!controller.signal.aborted) setScenarioLoading(false); }    
}
    void reopen(); return () => { controller.abort(); previewRequest.current?.abort(); };
  }, [restoreInputs]);

  function resetForm() {
    setStrengths({}); setSavedScenario(null); setScenarioError(""); setScenarioMessage(""); setPatchUncertain(false); window.history.replaceState(null, "", "/matches");
    setTeam1Id("");
    setTeam2Id("");

    setMinute(0);

    setTeam1Score(0);
    setTeam2Score(0);

    setTeam1Possession(50);
    setTeam2Possession(50);

    setTeam1TotalShots(0);
    setTeam2TotalShots(0);

    setTeam1ShotsOnTarget(0);
    setTeam2ShotsOnTarget(0);

    setTeam1BigChances(0);
    setTeam2BigChances(0);

    setTeam1DefenderBlocks(0);
    setTeam2DefenderBlocks(0);

    setTeam1GoalkeeperSaves(0);
    setTeam2GoalkeeperSaves(0);

    setTeam1Corners(0);
    setTeam2Corners(0);

    setTeam1YellowCards(0);
    setTeam2YellowCards(0);

    setTeam1RedCards(0);
    setTeam2RedCards(0);

    setPrediction(null);
    setError("");

    sessionStorage.removeItem("goalstats-current-prediction");
  }

  function formInput(): ScenarioInput {
    if (!teams.some(t => t.team_id === team1Id) || !teams.some(t => t.team_id === team2Id)) throw new Error("Select two valid catalog teams.");
    const scenario = {
      team1,
      team2,
      minute,
      extra_minute: 0,
      status: "",

      team1_stats: {
        goals: team1Score,
        big_chances: team1BigChances,
        defender_blocks: team1DefenderBlocks,
        goalkeeper_saves: team1GoalkeeperSaves,
        corners: team1Corners,
        yellow_cards: team1YellowCards,
        red_cards: team1RedCards,
        shots: team1TotalShots,
        shots_on_target: team1ShotsOnTarget,
        possession: team1Possession,
      },

      team2_stats: {
        goals: team2Score,
        big_chances: team2BigChances,
        defender_blocks: team2DefenderBlocks,
        goalkeeper_saves: team2GoalkeeperSaves,
        corners: team2Corners,
        yellow_cards: team2YellowCards,
        red_cards: team2RedCards,
        shots: team2TotalShots,
        shots_on_target: team2ShotsOnTarget,
        possession: team2Possession,
      },
    };

    const ratings = Object.fromEntries((["team1", "team2"] as const).flatMap(side => strengthFields.map(f => { const key: StrengthKey = `${side}_${f}`, value = strengths[key]; if (value === undefined || !value.trim()) throw new Error("Enter all ten hypothetical strength assumptions."); return [key, Number(value)]; })));
    return parseScenarioInput({ team1_id: team1Id, team2_id: team2Id, match_minute: scenario.minute, ...ratings, ...Object.fromEntries((["team1", "team2"] as const).flatMap(side => statFields.map(f => [`${side}_${f}`, scenario[`${side}_stats`][f]]))), team1_fifa_rank: savedScenario?.team1_fifa_rank ?? null, team2_fifa_rank: savedScenario?.team2_fifa_rank ?? null, team1_modifier_total: savedScenario?.team1_modifier_total ?? 0, team2_modifier_total: savedScenario?.team2_modifier_total ?? 0, title: savedScenario?.title ?? null, match_id: savedScenario?.match_id ?? null });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || scenarioLoading) return;

    if (!team1Id || !team2Id) {
      setError("Please select two teams.");
      return;
    }

    if (team1Id === team2Id) {
      setError("Team 1 and Team 2 must be different.");
      return;
    }

    if (Math.abs(team1Possession + team2Possession - 100) > 0.01) {
      setError("Team possession must add up to 100%.");
      return;
    }

    setError("");
    setPrediction(null);
    setLoading(true); submitting.current = true;

    try {
      const input = previewInput(formInput()), controller = new AbortController(); previewRequest.current = controller;
      const response = await previewPrediction(input, controller.signal);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.detail || "Unable to calculate prediction."
        );
      }

      if (controller.signal.aborted) return;
      const predictionData = parsePredictionOutput(data);
      if (predictionData.team1 !== team1 || predictionData.team2 !== team2 || predictionData.minute !== input.match_minute) throw new Error("Preview response does not match requested inputs.");

      setPrediction(predictionData);

      sessionStorage.setItem(
        "goalstats-current-prediction",
        JSON.stringify({ version: 2, kind: "preview", input, output: predictionData })
      );

      router.push("/predictions");
    } catch (err) {
      if (previewRequest.current?.signal.aborted) return;

      setError(
        err instanceof Error
          ? err.message
          : "Unable to calculate prediction."
      );
    } finally {
      setLoading(false); submitting.current = false;
    }
  }

  function percent(value: number) {
    return `${(value * 100).toFixed(1)}%`;
  }

  async function updateScenario() {
    if (!savedScenario || submitting.current || patchUncertain || catalogLoading || catalogError || teams.length < 2) return;
    submitting.current = true; setLoading(true); setError(""); setScenarioMessage(""); let sent = false;
    try {      
const input = formInput(), patch = scenarioPatch(savedScenario, input); if (!Object.keys(patch).length) { setScenarioMessage("No match-state changes to save."); return; }
      sent = true; const response = await patchScenario(savedScenario.scenario_id, patch);
      if (response.status < 500) sent = false; const data = await response.json(); if (!response.ok) throw new Error(data?.detail || "Unable to update scenario."); sent = true; const updated = parseScenario(data); if (updated.scenario_id !== savedScenario.scenario_id) throw new Error("Invalid scenario identity."); setSavedScenario(updated); restoreInputs(updated); setScenarioMessage("Scenario state updated. Existing predictions are unchanged; no prediction was generated."); sent = false;
    } catch (err) { if (sent) setPatchUncertain(true); setError(`${err instanceof Error ? err.message : "Unable to update scenario."}${sent ? " Update outcome is uncertain. Reopen the saved scenario to inspect it before retrying." : ""}`); } finally { submitting.current = false; setLoading(false); }
  }

  return {
    competitionLoading,
    competitionError,
    retryTeams: () => { if (!catalogLoading) setTeamRefresh(value => value + 1); },
    retryCompetitions: () => { if (!competitionLoading) setCompetitionRefresh(value => value + 1); },
    retryMatches: () => { if (!matchesLoading) setMatchesRefresh(value => value + 1); },
    strengths,
    setStrengths,
    savedScenario,
    scenarioLoading,
    scenarioError,
    scenarioMessage,
    patchUncertain,
    teams,
    team1Id,
    setTeam1Id,
    team2Id,
    setTeam2Id,
    minute,
    setMinute,
    team1Score,
    setTeam1Score,
    team2Score,
    setTeam2Score,
    team1Possession,
    setTeam1Possession,
    team2Possession,
    setTeam2Possession,
    team1TotalShots,
    setTeam1TotalShots,
    team2TotalShots,
    setTeam2TotalShots,
    team1ShotsOnTarget,
    setTeam1ShotsOnTarget,
    team2ShotsOnTarget,
    setTeam2ShotsOnTarget,
    team1BigChances,
    setTeam1BigChances,
    team2BigChances,
    setTeam2BigChances,
    team1DefenderBlocks,
    setTeam1DefenderBlocks,
    team2DefenderBlocks,
    setTeam2DefenderBlocks,
    team1GoalkeeperSaves,
    setTeam1GoalkeeperSaves,
    team2GoalkeeperSaves,
    setTeam2GoalkeeperSaves,
    team1Corners,
    setTeam1Corners,
    team2Corners,
    setTeam2Corners,
    team1YellowCards,
    setTeam1YellowCards,
    team2YellowCards,
    setTeam2YellowCards,
    team1RedCards,
    setTeam1RedCards,
    team2RedCards,
    setTeam2RedCards,
    prediction,
    loading,
    error,
    team1,
    team2,
    competitions,
    catalogLoading,
    catalogError,
    matches,
    matchesLoading,
    matchesError,
    filters,
    setFilters,
    pageSize,
    resetForm,
    handleSubmit,
    percent,
    updateScenario,
  };
}
export type MatchesViewController = ReturnType<typeof useMatches>;
