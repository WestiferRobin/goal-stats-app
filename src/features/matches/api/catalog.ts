import { footballRequest } from "@/features/auth/api/session-state";
import type { ReadOptions } from "@/lib/api/types";

export function getCompetitions(options: ReadOptions = {}) {
  return footballRequest("/api/football/catalog/competitions", options);
}
export function getMatches(params: URLSearchParams, options: ReadOptions = {}) {
  return footballRequest(`/api/football/catalog/matches?${params}`, options);
}
export function getMatch(matchId: number, options: ReadOptions = {}) {
  return footballRequest(`/api/football/catalog/matches/${matchId}`, options);
}
