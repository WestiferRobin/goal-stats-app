import { expect, it } from "vitest";
import { requiresFootballSession } from "./access-policy";
it.each(["catalog/teams", "catalog/competitions", "catalog/matches", "catalog/matches?limit=50&offset=0"])("permits only initial preview %s", path => {
  const u = new URL(path, "https://example.test/");
  expect(requiresFootballSession(u.pathname.slice(1), u.searchParams)).toBe(false);
});
it.each(["catalog/teams/1", "catalog/teams/1/summary", "catalog/matches/1", "catalog/matches/insights?team1_id=1&team2_id=2", "catalog/matches?team_id=1", "catalog/matches?offset=50", "catalog/matches?limit=50&limit=50", "predictions/preview", "competitions/simulate", "evaluations/backtests", "scenarios"])("protects interactive request %s", path => {
  const u = new URL(path, "https://example.test/");
  expect(requiresFootballSession(u.pathname.slice(1), u.searchParams)).toBe(true);
});
