import { beforeEach, afterEach, expect, it, vi } from "vitest";
beforeEach(() => { vi.resetModules(); sessionStorage.clear(); });
afterEach(() => vi.unstubAllGlobals());
const user = {user_id: 1, email: "first@example.test", created_at: "2026-12-07T00:00:00Z"};
it("sends the CSRF header on login and bodyless logout, never a service token", async () => {
  const fetch = vi.fn().mockResolvedValueOnce(Response.json(user)).mockResolvedValueOnce(Response.json({message: "Logged out"}));
  vi.stubGlobal("fetch", fetch);
  const api = await import("./auth-api");
  await api.loginUser({email: user.email, password: "Long test password!"});
  await api.logoutUser();
  expect(fetch.mock.calls[0]).toEqual(["/api/auth/login", expect.objectContaining({credentials: "same-origin", cache: "no-store", headers: {"Content-Type": "application/json", "X-GoalStats-CSRF": "1"}})]);
  expect(fetch.mock.calls[1]).toEqual(["/api/auth/logout", expect.objectContaining({method: "POST", body: undefined, headers: {"X-GoalStats-CSRF": "1"}})]);
  expect(fetch).toHaveBeenCalledTimes(2);
});
it("ignores an old me rejection arriving after successful login", async () => {
  let resolve!: (response: Response) => void;
  const fetch = vi.fn().mockImplementationOnce(() => new Promise<Response>(done => {resolve = done;})).mockResolvedValueOnce(Response.json(user));
  vi.stubGlobal("fetch", fetch);
  const api = await import("./auth-api");
  const old = api.getCurrentUser();
  await api.loginUser({email: user.email, password: "Long test password!"});
  resolve(Response.json({}, {status: 401}));
  expect(await old).toEqual(user);
  expect((await import("./session-state")).currentSessionUser()).toEqual(user);
});
it("does not interpret an unavailable service as logout or erase uncertain-write recovery", async () => {
  const state = await import("./session-state"); state.observeSession(user);
  sessionStorage.setItem("goalstats-pending-save", '{"kind":"create"}');
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({}, {status: 503})));
  await expect((await import("./auth-api")).getCurrentUser()).rejects.toMatchObject({status: 503});
  expect(state.currentSessionUser()).toEqual(user);
  expect(sessionStorage.getItem("goalstats-pending-save")).not.toBeNull();
});

it("deduplicates concurrent account checks but starts fresh verification after an account transition", async () => {
  const pending: ((r: Response) => void)[] = [];
  const fetch = vi.fn(() => new Promise<Response>(resolve => pending.push(resolve)));
  vi.stubGlobal("fetch", fetch);
  const api = await import("./auth-api");
  const state = await import("./session-state");
  const first = api.getCurrentUser();
  expect(api.getCurrentUser()).toBe(first);
  state.observeSession(null);
  const second = api.getCurrentUser();
  expect(second).not.toBe(first);
  pending[0](Response.json(user));
  expect(await first).toBeNull();
  pending[1](Response.json({}, {status: 401}));
  expect(await second).toBeNull();
  expect(fetch).toHaveBeenCalledTimes(2);
});
it("ignores a stale network failure after a successful login", async () => {
  let reject!: (error: Error) => void;
  vi.stubGlobal("fetch", vi.fn().mockImplementationOnce(() => new Promise<Response>((_, fail) => {reject = fail;})).mockResolvedValueOnce(Response.json(user)));
  const api = await import("./auth-api");
  const old = api.getCurrentUser();
  await api.loginUser({email: user.email, password: "Long test password!"});
  reject(new Error("offline"));
  expect(await old).toEqual(user);
});

it("does not let a concurrent guest verification rejection undo a successful login", async () => {
  const response = (status: number, data: unknown) => ({ok: status === 200, status, json: async () => data});
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(response(401, {})).mockResolvedValueOnce(response(200, user)));
  const api = await import("./auth-api");
  await Promise.all([api.getCurrentUser(), api.loginUser({email: user.email, password: "Long test password!"})]);
  expect((await import("./session-state")).currentSessionUser()).toEqual(user);
});
