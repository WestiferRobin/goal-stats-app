// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { browserSessionCookies, sessionCookie, trustedMutation } from "./gateway-security";
afterEach(() => vi.unstubAllEnvs());
const origin = "https://app.example.test";
function mutation(headers: Record<string, string | undefined> = {}) {
  return new Request(`${origin}/api/auth/login`, {method: "POST", headers: {origin, "X-GoalStats-CSRF": "1", ...Object.fromEntries(Object.entries(headers).filter((entry): entry is [string, string] => entry[1] !== undefined))}});
}
it("requires both CSRF and exact origin", () => {
  expect(trustedMutation(mutation())).toBe(true);
  for (const headers of [{origin: ""}, {origin: "null"}, {origin: "https://evil.test"}, {"X-GoalStats-CSRF": ""}, {"X-GoalStats-CSRF": "0"}, {"sec-fetch-site": "cross-site"}]) expect(trustedMutation(mutation(headers))).toBe(false);
});
it.each([
  {"x-forwarded-host": "evil.test"}, {"x-forwarded-proto": "http"},
  {"x-forwarded-host": "app.example.test, evil.test"}, {"x-forwarded-proto": "https,http"},
  {forwarded: "host=evil.test;proto=https"},
  {origin: "https://evil.test", "x-forwarded-host": "evil.test", "x-forwarded-proto": "https"},
])("rejects forged or ambiguous forwarding headers %j", headers => expect(trustedMutation(mutation(headers))).toBe(false));
it("accepts a server-configured origin behind an internal proxy only when forwarding agrees", () => {
  vi.stubEnv("GOALSTATS_APP_ORIGIN", origin);
  const headers = {origin, "X-GoalStats-CSRF": "1", "x-forwarded-host": "app.example.test", "x-forwarded-proto": "https"};
  expect(trustedMutation(new Request("http://internal/api/auth/login", {method: "POST", headers}))).toBe(true);
  vi.stubEnv("GOALSTATS_APP_ORIGIN", origin + "/path");
  expect(trustedMutation(mutation())).toBe(false);
});
it("forwards only an unambiguous session cookie", () => {
  const request = (cookie: string) => new Request(origin, {headers: {cookie}});
  expect(sessionCookie(request("analytics=private; goalstats_session=abc_123-xyz; other=secret"))).toBe("goalstats_session=abc_123-xyz");
  for (const cookie of ["other=private", "goalstats_session=", "goalstats_session=one; goalstats_session=two", "goalstats_session=bad value"]) expect(sessionCookie(request(cookie))).toBeUndefined();
});
it("keeps active and legacy deletion paths distinct and strips domains", () => {
  const cookies = browserSessionCookies([
    "goalstats_session=active; Path=/api/v1; Domain=backend.test; HttpOnly; Secure; SameSite=Lax",
    "goalstats_session=; Path=/api/v1/auth; Max-Age=0; HttpOnly; SameSite=Lax",
    "other=secret; Path=/api/v1",
  ]);
  expect(cookies).toEqual([
    "goalstats_session=active; HttpOnly; Secure; SameSite=Lax; Path=/api",
    "goalstats_session=; Max-Age=0; HttpOnly; SameSite=Lax; Path=/api/auth",
  ]);
});
