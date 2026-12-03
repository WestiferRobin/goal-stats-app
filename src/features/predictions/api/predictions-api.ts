import type { ReadOptions } from "@/lib/api/types";
import type { PreviewInput } from "@/lib/football";

/** HTTP status stays visible to the save controller; POSTs are never retried here. */
export function getPrediction(id: number, options: ReadOptions = {}) {
  return fetch(`/api/football/predictions/${id}`, options);
}
export function getPredictionHistory(id: number, limit: number, offset: number, options: ReadOptions = {}) {
  return fetch(`/api/football/scenarios/${id}/predictions?limit=${limit}&offset=${offset}`, options);
}
export function generatePrediction(id: number) {
  return fetch(`/api/football/scenarios/${id}/predictions`, { method: "POST" });
}
export function previewPrediction(input: PreviewInput, signal: AbortSignal) {
  return fetch("/api/football/predictions/preview", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input), signal });
}
