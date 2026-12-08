import { footballRequest } from "@/features/auth/api/session-state";
import { privateRequest } from "@/features/auth/api/session-state";
import type { ReadOptions } from "@/lib/api/types";
import type { PreviewInput } from "@/lib/football";

/** HTTP status stays visible to the save controller; POSTs are never retried here. */
export function getPrediction(id: number, options: ReadOptions = {}) {
  return privateRequest(`/api/football/predictions/${id}`, options);
}
export function getPredictionHistory(id: number, limit: number, offset: number, options: ReadOptions = {}) {
  return privateRequest(`/api/football/scenarios/${id}/predictions?limit=${limit}&offset=${offset}`, options);
}
export function generatePrediction(id: number) {
  return privateRequest(`/api/football/scenarios/${id}/predictions`, { method: "POST", headers: { "X-GoalStats-CSRF": "1" } });
}
export function previewPrediction(input: PreviewInput, signal: AbortSignal) {
  return footballRequest("/api/football/predictions/preview", { method: "POST", headers: { "Content-Type": "application/json", "X-GoalStats-CSRF": "1" }, body: JSON.stringify(input), signal });
}
