import { beforeEach, afterEach, expect, it, vi } from "vitest";
beforeEach(() => { vi.resetModules(); sessionStorage.clear(); });
afterEach(() => vi.unstubAllGlobals());
const user = (user_id: number) => ({user_id, email: `${user_id}@example.test`, created_at: "2026-12-07T00:00:00Z"});
it("retains same-account pending writes on refresh, clears state on account change and logout", async () => {
  const state = await import("./session-state");
  sessionStorage.setItem("goalstats-account", "1");
  sessionStorage.setItem("goalstats-pending-save", '{"kind":"create"}');
  state.observeSession(user(1));
  expect(sessionStorage.getItem("goalstats-pending-save")).not.toBeNull();
  state.observeSession(user(2));
  expect(sessionStorage.getItem("goalstats-pending-save")).toBeNull();
  sessionStorage.setItem("goalstats-current-prediction", "private inputs");
  state.observeSession(null);
  expect(sessionStorage.getItem("goalstats-current-prediction")).toBeNull();
});
it("rejects a late private response after account change without replay", async () => {
  const state = await import("./session-state"); state.observeSession(user(1));
  let resolve!: (response: Response) => void;
  const fetch = vi.fn().mockImplementation(() => new Promise<Response>(done => {resolve = done;})); vi.stubGlobal("fetch", fetch);
  const pending = state.privateRequest("/api/football/scenarios", {method: "POST"});
  state.observeSession(user(2)); resolve(Response.json({scenario_id: 1}));
  await expect(pending).rejects.toMatchObject({name: "AbortError"});
  expect(fetch).toHaveBeenCalledTimes(1);
});
it.each([403,404,503])("keeps session and pending recovery on rejected/uncertain %s", async status => {
  const state = await import("./session-state"); state.observeSession(user(1));
  sessionStorage.setItem("goalstats-pending-save", '{"kind":"generate","scenario_id":1}');
  const fetch = vi.fn().mockResolvedValue(Response.json({}, {status})); vi.stubGlobal("fetch", fetch);
  expect((await state.privateRequest("/api/football/scenarios/1")).status).toBe(status);
  expect(state.currentSessionUser()?.user_id).toBe(1);
  expect(sessionStorage.getItem("goalstats-pending-save")).not.toBeNull();
  expect(fetch).toHaveBeenCalledTimes(1);
});
it("expires on 401 and prevents guest saved requests while leaving public fetches independent", async () => {
  const state = await import("./session-state"); state.observeSession(user(1));
  const fetch = vi.fn().mockResolvedValue(Response.json({}, {status: 401})); vi.stubGlobal("fetch", fetch);
  await state.privateRequest("/api/football/scenarios");
  expect(state.currentSessionUser()).toBeNull();
  expect((await state.privateRequest("/api/football/scenarios")).status).toBe(401);
  expect(fetch).toHaveBeenCalledTimes(1);
});

it("preserves a public guest preview through login but clears it on logout", async () => {
  const state = await import("./session-state"); state.observeSession(null);
  sessionStorage.setItem("goalstats-current-prediction", "guest draft");
  state.observeSession(user(1));
  expect(sessionStorage.getItem("goalstats-current-prediction")).toBe("guest draft");
  state.observeSession(null);
  expect(sessionStorage.getItem("goalstats-current-prediction")).toBeNull();
});

it("fails closed while verifying or unavailable and preserves same-account uncertain recovery", async () => {
  const state = await import("./session-state");
  const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
  expect(state.currentAccessState()).toBe("verifying");
  expect((await state.privateRequest("/api/football/scenarios")).status).toBe(401);
  state.observeSession(user(1));
  sessionStorage.setItem("goalstats-current-prediction", "private");
  sessionStorage.setItem("goalstats-pending-save", '{"kind":"create"}');
  const revision = state.sessionRevision();
  state.markSessionUnavailable();
  expect(state.sessionRevision()).toBeGreaterThan(revision);
  expect(state.currentAccessState()).toBe("unavailable");
  expect(state.currentSessionUser()).toBeUndefined();
  expect(sessionStorage.getItem("goalstats-current-prediction")).toBeNull();
  expect((await state.privateRequest("/api/football/scenarios")).status).toBe(401);
  state.markSessionVerifying();
  expect(state.currentAccessState()).toBe("verifying");
  state.observeSession(user(1));
  expect(state.currentAccessState()).toBe("authenticated");
  expect(sessionStorage.getItem("goalstats-pending-save")).not.toBeNull();
  expect(fetch).not.toHaveBeenCalled();
});
