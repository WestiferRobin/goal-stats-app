"use client";
import type { Team } from "@/lib/football";
import React from "react";
import { loadTournamentTeams, simulateTournament } from "../api/tournament";
import {
  buildTournamentRequest,
  participant, prefillParticipant,
  type Participant, type TournamentDraft, type TournamentRequest, type TournamentResult
} from "../domain/tournament";
const message = (error: unknown) => error instanceof Error ? error.message : "Unable to run simulation. Please try again.";

export function useTournament() {
  const [teams, setTeams] = React.useState<Team[]>([]);
  const [catalogLoading, setCatalogLoading] = React.useState(true);
  const [catalogError, setCatalogError] = React.useState("");
  const [refresh, setRefresh] = React.useState(0);
  const [draft, setDraft] = React.useState<TournamentDraft>({ size: 4, participants: [], simulations: "1000", seed: "" });
  const [result, setResult] = React.useState<{ data: TournamentResult; request: TournamentRequest } | null>(null);
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [replaceId, setReplaceId] = React.useState<number | null>(null);
  const active = React.useRef<AbortController | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    loadTournamentTeams(controller.signal).then(records => {
      if (!controller.signal.aborted) setTeams(records);
    }).catch(error => {
      if (!controller.signal.aborted) setCatalogError(message(error));
    }).finally(() => { if (!controller.signal.aborted) setCatalogLoading(false); });
    return () => controller.abort();
  }, [refresh]);
  React.useEffect(() => () => { active.current?.abort(); }, []);

  function change(next: TournamentDraft) {
    active.current?.abort(); active.current = null;
    setLoading(false); setResult(null); setError(""); setReplaceId(null); setDraft(next);
  }
  function updateParticipant(index: number, p: Participant) {
    change({ ...draft, participants: draft.participants.map((old, i) => i === index ? p : old) });
  }
  function toggle(team: Team) {
    const selected = draft.participants.some(p => p.team.team_id === team.team_id);
    change({ ...draft, participants: selected ? draft.participants.filter(p => p.team.team_id !== team.team_id) : [...draft.participants, participant(team)] });
  }
  function prefill(index: number, overwrite = false) {
    const p = draft.participants[index];
    try { updateParticipant(index, prefillParticipant(p, overwrite)); }
    catch { setReplaceId(p.team.team_id); }
  }
  async function run() {
    if (active.current) return;
    let request: TournamentRequest;
    try { request = buildTournamentRequest(draft); }
    catch (error) { setError(message(error)); return; }
    const controller = new AbortController(); active.current = controller;
    setLoading(true); setError(""); setResult(null);
    try {
      const data = await simulateTournament(request, controller.signal);
      if (!controller.signal.aborted && active.current === controller) setResult({ data, request });
    } catch (error) {
      if (!controller.signal.aborted && active.current === controller) setError(message(error));
    } finally {
      if (active.current === controller) { active.current = null; setLoading(false); }
    }
  }
  let validation = "";
  try { buildTournamentRequest(draft); } catch (error) { validation = message(error); }
  const ranked = teams.filter(t => t.fifa_rank !== null).sort((a, b) => a.fifa_rank! - b.fifa_rank! || a.team_id - b.team_id);

  return {
    teams,
    catalogLoading,
    setCatalogLoading,
    catalogError,
    setCatalogError,
    setRefresh,
    draft,
    result,
    error,
    loading,
    replaceId,
    setReplaceId,
    change,
    updateParticipant,
    toggle,
    prefill,
    run,
    validation,
    ranked,
  };
}
export type TournamentPanelController = ReturnType<typeof useTournament>;
