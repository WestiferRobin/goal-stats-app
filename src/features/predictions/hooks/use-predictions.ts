"use client";
import { isAuthenticated, sessionRevision } from "@/features/auth/api/session-state";
import { createScenario, getScenario, getScenarios } from "@/features/matches/api/scenarios";
import { generatePrediction, getPrediction, getPredictionHistory } from "@/features/predictions/api/predictions-api";
import { isCatalogId, parsePredictionHistory, parsePreviewSession, parseSavedPrediction, parseScenario, parseScenarioInput, parseScenarios, previewPredictionView, previewStorageKey, routeId, savedPredictionView, type ScenarioRecord, type SavedPrediction as SnapshotRecord, type PredictionView as StoredPrediction } from "@/lib/football";
import React from "react";

export function usePredictions() {
  const [result, setResult] =
    React.useState<StoredPrediction | null>(null);

  const [history, setHistory] =
    React.useState<SnapshotRecord[]>([]);

  const [error, setError] = React.useState("");
  const [historyError, setHistoryError] = React.useState("");
  const [saveMessage, setSaveMessage] = React.useState("");

  const [saving, setSaving] = React.useState(false);
  const [loadingHistory, setLoadingHistory] = React.useState(false);

  const [scenarioId, setScenarioId] = React.useState<number | null>(null);
  const [selectedScenario, setSelectedScenario] = React.useState<ScenarioRecord | null>(null);
  const [scenarios, setScenarios] = React.useState<ScenarioRecord[]>([]);
  const [scenarioOffset, setScenarioOffset] = React.useState(0);
  const [scenarioRefresh, setScenarioRefresh] = React.useState(0);
  const [scenariosLoading, setScenariosLoading] = React.useState(true);
  const [scenariosError, setScenariosError] = React.useState("");
  const [initialLoading, setInitialLoading] = React.useState(true);
  const [historyOffset, setHistoryOffset] = React.useState(0);
  const [historyRefresh, setHistoryRefresh] = React.useState(0);
  const [uncertain, setUncertain] = React.useState<"create" | "generate" | null>(null);
  const [historyReviewed, setHistoryReviewed] = React.useState(false);
  const savingRef = React.useRef(false);
  const mounted = React.useRef(true);
  const detailRequest = React.useRef<AbortController | null>(null);
  const historyRequest = React.useRef<AbortController | null>(null);
  const pendingKey = "goalstats-pending-save";
  const pageSize = 50;

  function clearPending() {
    try { sessionStorage.removeItem(pendingKey); } catch { /* The URL still retains known server IDs. */ }
  }
  function retainLocation(id: number, predictionId?: number) {
    if (!mounted.current || window.location.pathname !== "/predictions") return;
    window.history.replaceState(null, "", predictionId ? `/predictions?prediction_id=${predictionId}` : `/predictions?scenario_id=${id}`);
  }

  React.useEffect(() => {
    mounted.current = true;
    const controller = new AbortController();
    async function initialize() {
      try {
        if (!isAuthenticated()) return;
        const params = new URLSearchParams(window.location.search);
        const predictionId = routeId(params.get("prediction_id"));
        const requestedScenario = routeId(params.get("scenario_id"));
        if (predictionId && requestedScenario) throw new Error("Open either a prediction or a scenario, not both.");
        let pendingGeneration: number | null = null;
        try {
          const pending = sessionStorage.getItem(pendingKey);
          if (pending) {
            const marker: unknown = JSON.parse(pending);
            if (marker && typeof marker === "object" && "kind" in marker && marker.kind === "create") setUncertain("create");
            if (marker && typeof marker === "object" && "kind" in marker && marker.kind === "generate" && "scenario_id" in marker && isCatalogId(marker.scenario_id)) {
              pendingGeneration = marker.scenario_id;
              if (!predictionId && (!requestedScenario || requestedScenario === marker.scenario_id)) {
                setUncertain("generate"); setScenarioId(marker.scenario_id);
              }
            }
          }
        } catch { /* Durable GETs do not require browser storage. */ }
        if (predictionId) {
          const response = await getPrediction(predictionId, { signal: controller.signal });
          const data = await response.json();
          if (!response.ok) throw new Error(data?.detail || "Unable to retrieve saved prediction.");
          const record = parseSavedPrediction(data);
          if (record.prediction_id !== predictionId) throw new Error("Prediction ID does not match the requested record.");
          if (controller.signal.aborted) return;
          setResult(savedPredictionView(record)); setScenarioId(record.scenario_id);
          if (pendingGeneration === record.scenario_id) setUncertain("generate");
        } else if (requestedScenario) {
          setScenarioId(requestedScenario);
        } else {
          const stored = sessionStorage.getItem(previewStorageKey);
          if (stored) setResult(previewPredictionView(parsePreviewSession(JSON.parse(stored))));
        }
      } catch (err) {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Unable to load prediction.");
      } finally {
        if (!controller.signal.aborted) setInitialLoading(false);
      }
    }
    void initialize();
    return () => { mounted.current = false; controller.abort(); detailRequest.current?.abort(); };
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    async function discover() {
      if (!isAuthenticated()) { setScenariosLoading(false); return; }
      setScenariosLoading(true); setScenariosError("");
      try {
        const response = await getScenarios(pageSize, scenarioOffset, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data?.detail || "Unable to load saved scenarios.");
        const records = parseScenarios(data);
        if (!controller.signal.aborted) setScenarios(records);
      } catch (err) {
        if (!controller.signal.aborted) setScenariosError(err instanceof Error ? err.message : "Unable to load saved scenarios.");
      } finally { if (!controller.signal.aborted) setScenariosLoading(false); }
    }
    void discover();
    return () => controller.abort();
  }, [scenarioOffset, scenarioRefresh]);

  React.useEffect(() => {
    const controller = new AbortController();
    async function reopen() {
      if (!scenarioId) return;
      try {
        const response = await getScenario(scenarioId, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data?.detail || "Unable to reopen saved scenario.");
        const record = parseScenario(data);
        if (record.scenario_id !== scenarioId) throw new Error("Invalid scenario identity.");
        if (!controller.signal.aborted) setSelectedScenario(record);
      } catch (err) { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Unable to reopen saved scenario."); }
    }
    void reopen();
    return () => controller.abort();
  }, [scenarioId]);

  React.useEffect(() => {
    historyRequest.current?.abort();
    const controller = new AbortController();
    historyRequest.current = controller;
    async function historyPage() {
      if (!scenarioId) return;
      setLoadingHistory(true); setHistoryError(""); setHistory([]);
      try {
        const response = await getPredictionHistory(scenarioId, pageSize, historyOffset, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data?.detail || "Unable to load prediction history.");
        const records = parsePredictionHistory(data, scenarioId);
        if (!controller.signal.aborted) { setHistory(records); setHistoryReviewed(true); }
      } catch (err) {
        if (!controller.signal.aborted) setHistoryError(err instanceof Error ? err.message : "Unable to load prediction history.");
      } finally { if (!controller.signal.aborted) setLoadingHistory(false); }
    }
    void historyPage();
    return () => controller.abort();
  }, [scenarioId, historyOffset, historyRefresh]);

  function loadHistory() { setHistoryReviewed(false); setHistoryOffset(0); setHistoryRefresh(value => value + 1); }
  function percentFraction(value: number) { return `${(value * 100).toFixed(1)}%`; }
  function percentValue(value: number) { return `${Number(value).toFixed(1)}%`; }

  async function saveSnapshot() {
    if (!isAuthenticated()) { setError("Log in to save scenarios and predictions. Public previews remain available."); return; }
    const accountRevision = sessionRevision();
    const stale = () => !mounted.current || accountRevision !== sessionRevision();
    if (savingRef.current || uncertain || (!result && !selectedScenario)) return;
    detailRequest.current?.abort();
    savingRef.current = true; setSaving(true); setError(""); setSaveMessage("");
    let id = scenarioId;
    let stage: "create" | "generate" = id ? "generate" : "create";
    let sent = false;
    let status: number | undefined;
    try {
      if (!id) {
        if (!result || result.saved) throw new Error("Load an unsaved preview before creating a scenario.");
        // A marker precedes the request so refresh cannot quietly turn an uncertain save into a retry.
        sessionStorage.setItem(pendingKey, JSON.stringify({ kind: "create" }));
        const input = parseScenarioInput(result.scenario.input);
        sent = true;
        const response = await createScenario(input);
        status = response.status;
        const data = await response.json();
        if (stale()) return;
        if (status !== 201) throw new Error(data?.detail || "Unable to create scenario.");
        const record = parseScenario(data);
        id = record.scenario_id;
        // Retain identity before any second request. These are separate transactions.
        setScenarioId(id); setSelectedScenario(record); retainLocation(id);
        setSaveMessage(`Scenario #${id} saved. Generating its prediction...`);
        setScenarioRefresh(value => value + 1);
        sent = false;
      }
      stage = "generate"; status = undefined;
      sessionStorage.setItem(pendingKey, JSON.stringify({ kind: "generate", scenario_id: id }));
      setHistoryReviewed(false);
      sent = true;
      const response = await generatePrediction(id!);
      status = response.status;
      const data = await response.json();
      if (stale()) return;
      if (status !== 201) throw new Error(data?.detail || "Unable to generate saved prediction.");
      const record = parseSavedPrediction(data);
      if (record.scenario_id !== id) throw new Error("Saved prediction belongs to another scenario.");
      setResult(savedPredictionView(record)); retainLocation(id, record.prediction_id);
      clearPending(); setUncertain(null);
      setSaveMessage(`Prediction #${record.prediction_id} saved for scenario #${id}.`);
      loadHistory();
    } catch (err) {
      if (stale()) return;
      const unknownOutcome = sent && (status === undefined || status >= 500 || (status >= 200 && status < 300));
      if (unknownOutcome) {
        setUncertain(stage);
        if (stage === "generate") {
          setHistoryReviewed(false);
          setHistoryOffset(0); setHistoryRefresh(value => value + 1);
        } else setScenarioRefresh(value => value + 1);
      } else clearPending();
      setError(`${err instanceof Error ? err.message : "Unable to save prediction."}${unknownOutcome ? stage === "create" ? " Creation outcome is uncertain. Inspect saved scenarios before deciding to create another." : " Generation outcome is uncertain. Inspect the refreshed history; another generation may append a duplicate." : id ? ` Scenario #${id} is retained. You can retry generation without creating another scenario.` : " Your preview is preserved."}`);
    } finally { savingRef.current = false; setSaving(false); }
  }

  async function loadSnapshot(snapshot: SnapshotRecord) {
    if (savingRef.current) return;
    detailRequest.current?.abort();
    const controller = new AbortController(); detailRequest.current = controller;
    setHistoryError("");
    try {
      const response = await getPrediction(snapshot.prediction_id, { signal: controller.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.detail || "Unable to retrieve prediction.");
      const record = parseSavedPrediction(data);
      if (record.prediction_id !== snapshot.prediction_id || record.scenario_id !== scenarioId) throw new Error("Invalid saved prediction identity.");
      if (controller.signal.aborted) return;
      setResult(savedPredictionView(record)); retainLocation(record.scenario_id, record.prediction_id);
      setSaveMessage("Saved prediction loaded from its immutable inputs and output.");
      if (uncertain === "generate") { clearPending(); setUncertain(null); }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) { if (!controller.signal.aborted) setHistoryError(err instanceof Error ? err.message : "Unable to retrieve prediction."); }
  }

  return {
    authenticated: isAuthenticated(),
    result,
    history,
    error,
    setError,
    historyError,
    saveMessage,
    saving,
    loadingHistory,
    scenarioId,
    selectedScenario,
    scenarios,
    scenarioOffset,
    setScenarioOffset,
    setScenarioRefresh,
    scenariosLoading,
    scenariosError,
    initialLoading,
    historyOffset,
    setHistoryOffset,
    uncertain,
    setUncertain,
    historyReviewed,
    pageSize,
    clearPending,
    loadHistory,
    percentFraction,
    percentValue,
    saveSnapshot,
    loadSnapshot,
  };
}
export type PredictionsViewController = ReturnType<typeof usePredictions>;
