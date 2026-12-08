"use client";
import { isAuthenticated } from "@/features/auth/api/session-state";
import { getPrediction, getPredictionHistory } from "@/features/predictions/api/predictions-api";
import { parsePredictionHistory, parsePreviewSession, parseSavedPrediction, previewPredictionView, previewStorageKey, routeId, savedPredictionView, type SavedPrediction as SnapshotRecord, type PredictionView as StoredPrediction } from "@/lib/football";
import React from "react";

export function useMatchAnalytics() {
  const [current, setCurrent] =
    React.useState<StoredPrediction | null>(null);

  const [history, setHistory] =
    React.useState<SnapshotRecord[]>([]);

  const [loadingHistory, setLoadingHistory] =
    React.useState(false);

  const [error, setError] =
    React.useState("");

  const [historyError, setHistoryError] =
    React.useState("");

  const [scenarioId, setScenarioId] = React.useState<number | null>(null);
  const [initialLoading, setInitialLoading] = React.useState(true);
  const [historyOffset, setHistoryOffset] = React.useState(0);
  const [historyRefresh, setHistoryRefresh] = React.useState(0);
  const pageSize = 50;
  React.useEffect(() => {
    const controller = new AbortController();
    async function loadCurrent() {
      try {
        if (!isAuthenticated()) return;
        const params = new URLSearchParams(window.location.search);
        const predictionId = routeId(params.get("prediction_id"));
        const requestedScenario = routeId(params.get("scenario_id"));
        if (predictionId && requestedScenario) throw new Error("Open either a saved prediction or a scenario.");
        if (predictionId) {
          const response = await getPrediction(predictionId, { signal: controller.signal });
          const data = await response.json();
          if (!response.ok) throw new Error(data?.detail || "Unable to load saved analytics.");
          const record = parseSavedPrediction(data);
          if (record.prediction_id !== predictionId) throw new Error("Invalid prediction identity.");
          if (!controller.signal.aborted) { setCurrent(savedPredictionView(record)); setScenarioId(record.scenario_id); }
        } else if (requestedScenario) {
          const response = await getPredictionHistory(requestedScenario, 1, 0, { signal: controller.signal });
          const data = await response.json();
          if (!response.ok) throw new Error(data?.detail || "Unable to load scenario predictions.");
          const records = parsePredictionHistory(data, requestedScenario);
          if (controller.signal.aborted) return;
          setScenarioId(requestedScenario);
          if (records[0]) setCurrent(savedPredictionView(records[0]));
          else setError("This scenario has no saved predictions yet. Open Predictions to generate one explicitly.");
        } else {
          const stored = sessionStorage.getItem(previewStorageKey);
          if (stored) setCurrent(previewPredictionView(parsePreviewSession(JSON.parse(stored))));
        }
      } catch (err) {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Unable to load analytics.");
      } finally { if (!controller.signal.aborted) setInitialLoading(false); }
    }
    void loadCurrent();
    return () => controller.abort();
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    async function historyPage() {
      if (!scenarioId) return;
      setLoadingHistory(true); setHistoryError(""); setHistory([]);
      try {
        const response = await getPredictionHistory(scenarioId, pageSize, historyOffset, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data?.detail || "Unable to load saved analytics history.");
        const records = parsePredictionHistory(data, scenarioId);
        if (!controller.signal.aborted) setHistory(records);
      } catch (err) {
        if (!controller.signal.aborted) setHistoryError(err instanceof Error ? err.message : "Unable to load saved analytics history.");
      } finally { if (!controller.signal.aborted) setLoadingHistory(false); }
    }
    void historyPage();
    return () => controller.abort();
  }, [scenarioId, historyOffset, historyRefresh]);

  function loadHistory() { setHistoryRefresh(value => value + 1); }

  return { current, history, loadingHistory, error, historyError, scenarioId, initialLoading, historyOffset, setHistoryOffset, pageSize, loadHistory };
}
export type MatchAnalyticsController = ReturnType<typeof useMatchAnalytics>;
