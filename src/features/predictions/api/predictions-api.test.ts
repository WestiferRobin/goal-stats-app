import { beforeEach as beforeAuthenticatedCase } from "vitest";
import { observeSession } from "@/features/auth/api/session-state";
beforeAuthenticatedCase(() => observeSession({user_id: 1, email: "fixture@example.test", created_at: "2026-12-07T00:00:00Z"}));
import { afterEach, expect, it, vi } from "vitest";
import { generatePrediction, getPrediction, getPredictionHistory } from "./predictions-api";
import { getScenario, getScenarios } from "@/features/matches/api/scenarios";

afterEach(() => vi.unstubAllGlobals());
it("keeps generation genuinely bodyless and leaves uncertain failures visible without retrying", async () => {
  const response = Response.json({ detail: "Unknown save outcome" }, { status: 503 });
  const fetch = vi.fn().mockResolvedValue(response); vi.stubGlobal("fetch", fetch);
  expect(await generatePrediction(7)).toBe(response);
  expect(fetch).toHaveBeenCalledExactlyOnceWith("/api/football/scenarios/7/predictions", { method: "POST", headers: { "X-GoalStats-CSRF": "1" }, cache: "no-store", credentials: "same-origin" });
  const failure = new TypeError("Connection lost"); fetch.mockReset().mockRejectedValue(failure);
  await expect(generatePrediction(7)).rejects.toBe(failure);
  expect(fetch).toHaveBeenCalledTimes(1);
});
it("keeps durable detail/history reads separate and forwards cancellation and pagination", async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json([])); vi.stubGlobal("fetch", fetch);
  const signal = new AbortController().signal;
  await getPrediction(12, { signal });
  await getPredictionHistory(7, 50, 100, { signal });
  await getScenario(7, { signal });
  await getScenarios(50, 100, { signal });
  expect(fetch.mock.calls).toEqual([
    ["/api/football/predictions/12", { signal, cache: "no-store", credentials: "same-origin" }],
    ["/api/football/scenarios/7/predictions?limit=50&offset=100", { signal, cache: "no-store", credentials: "same-origin" }],
    ["/api/football/scenarios/7", { signal, cache: "no-store", credentials: "same-origin" }],
    ["/api/football/scenarios?limit=50&offset=100", { signal, cache: "no-store", credentials: "same-origin" }],
  ]);
});
