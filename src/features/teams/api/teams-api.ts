import { footballRequest } from "@/features/auth/api/session-state";
import { footballJson as json } from "@/lib/api/browser-json";
import { parseTeams } from "@/lib/football";
/** Normalized catalog reads shared by the football features; never legacy name-based routes. */
import type { ReadOptions } from "@/lib/api/types";
export function getTeams(options: ReadOptions = {}) {
  return footballRequest("/api/football/catalog/teams", options);
}
export function getTeam(teamId: number, options: ReadOptions = {}) {
  return footballRequest(`/api/football/catalog/teams/${teamId}`, options);
}
export function getTeamInsights(params: URLSearchParams, options: ReadOptions = {}) {
  return footballRequest(`/api/football/catalog/matches/insights?${params}`, options);
}

export async function loadTeams(signal: AbortSignal) {
  const teams = parseTeams(await json("/api/football/catalog/teams", { signal }));
  if (new Set(teams.map(team => team.team_id)).size !== teams.length) throw new Error("Invalid catalog: duplicate team IDs.");
  return teams;
}
