import { privateRequest } from "@/features/auth/api/session-state";
import type { ReadOptions } from "@/lib/api/types";
import type { ScenarioInput } from "@/lib/football";

// Return the HTTP response so the workflow can distinguish rejected from uncertain writes.
// No automatic retries, caching or ownership assignment at this layer.
export function getScenario(id: number, options: ReadOptions = {}) {
  return privateRequest(`/api/football/scenarios/${id}`, options);
}
export function getScenarios(limit: number, offset: number, options: ReadOptions = {}) {
  return privateRequest(`/api/football/scenarios?limit=${limit}&offset=${offset}`, options);
}
export function createScenario(input: ScenarioInput) {
  return privateRequest("/api/football/scenarios", { method: "POST", headers: { "Content-Type": "application/json", "X-GoalStats-CSRF": "1" }, body: JSON.stringify(input) });
}
export function updateScenario(id: number, patch: Partial<ScenarioInput>) {
  return privateRequest(`/api/football/scenarios/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json", "X-GoalStats-CSRF": "1" }, body: JSON.stringify(patch) });
}
