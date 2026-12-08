// @vitest-environment node
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { POST as authPost } from "@/app/api/auth/[...path]/route";
import { GET, POST, PATCH } from "@/app/api/football/[...path]/route";
import { request } from "./client";
vi.mock("./client", () => ({request: vi.fn()}));
const context = (path: string) => ({params: Promise.resolve({path: path.split("/")})});
beforeEach(() => {
  vi.stubEnv("NODE_ENV", "test"); vi.stubEnv("VERCEL", ""); vi.stubEnv("FOOTBALL_API_BASE_URL", "http://127.0.0.1:5100");
  vi.mocked(request).mockResolvedValue({data: {}, status: 200, mediaType: "application/json", location: null});
});
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks(); });
it.each([[authPost,"auth","login"], [POST,"football","scenarios"], [PATCH,"football","scenarios/1"], [POST,"football","predictions/preview"]] as const)("rejects missing CSRF/origin before forwarding %#", async (handler, gateway, path) => {
  for (const headers of [{origin: "http://localhost"}, {"X-GoalStats-CSRF": "1"}, {origin: "http://localhost", "X-GoalStats-CSRF": "1", "x-forwarded-host": "evil.test"}]) {
    const response = await handler(new Request(`http://localhost/api/${gateway}/${path}`, {method: path === "scenarios/1" ? "PATCH" : "POST", headers: Object.fromEntries(Object.entries(headers).filter((entry): entry is [string, string] => entry[1] !== undefined))}), context(path));
    expect(response.status).toBe(403);
  }
  expect(request).not.toHaveBeenCalled();
});
it.each(["scenarios", "scenarios/1", "scenarios/1/predictions", "predictions/1"])("forwards only the session on private GET %s", async path => {
  await GET(new Request(`http://localhost/api/football/${path}`, {headers: {cookie: "other=private; goalstats_session=verified-token", Authorization: "Bearer browser-forgery"}}), context(path));
  expect(request).toHaveBeenCalledExactlyOnceWith(`http://127.0.0.1:5100/api/v1/${path}`, expect.objectContaining({headers: {Cookie: "goalstats_session=verified-token"}}));
});
it("keeps public catalog reads free of session cookies", async () => {
  await GET(new Request("http://localhost/api/football/catalog/teams", {headers: {cookie: "goalstats_session=verified-token"}}), context("catalog/teams"));
  expect(request).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({headers: {}}));
});
it.each([[authPost, "auth", "register"], [POST, "football", "scenarios"]] as const)("accepts matching Vercel forwarding without relaying proxy metadata %#", async (handler, gateway, path) => {
  const origin = "https://goal-stats-app.vercel.app";
  vi.stubEnv("NODE_ENV", "production"); vi.stubEnv("VERCEL", "1");
  vi.stubEnv("GOALSTATS_APP_ORIGIN", origin);
  vi.stubEnv("FOOTBALL_API_BASE_URL", "https://goal-stats-service.onrender.com");
  const token = "test-only-service-credential-32-characters";
  vi.stubEnv("SERVICE_API_TOKEN", token);
  const response = await handler(new Request(`http://internal/api/${gateway}/${path}`, {method: "POST", headers: {
    origin, host: "goal-stats-app.vercel.app", "Content-Type": "application/json", "X-GoalStats-CSRF": "1",
    "x-forwarded-host": "goal-stats-app.vercel.app", "x-forwarded-proto": "https",
    forwarded: "for=192.0.2.1;host=goal-stats-app.vercel.app;proto=https;sig=opaque==;exp=1796690000",
    Authorization: "Bearer untrusted-browser-credential",
  }, body: "{}"}), context(path));
  expect(response.status).toBe(200);
  expect(request).toHaveBeenCalledExactlyOnceWith(`https://goal-stats-service.onrender.com/api/v1/${gateway === "auth" ? "auth/" : ""}${path}`, expect.objectContaining({
    headers: {Authorization: `Bearer ${token}`, "X-GoalStats-CSRF": "1"}, body: {},
  }));
});
