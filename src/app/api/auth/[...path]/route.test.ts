
 // @vitest-environment node
 import { afterEach, expect, it, vi } from "vitest";
 import { GET, POST } from "./route";
 import { request } from "@/lib/api/client";
 import { ApiError } from "@/lib/api/error";

 vi.mock("@/lib/api/client", () => ({
   request: vi.fn(),
 }));

 const context = (path: string) => ({
   params: Promise.resolve({ path: path.split("/") }),
 });

 const origin = "http://localhost:3000";
 const backend = "http://127.0.0.1:5100";

 const user = {
   user_id: 1,
   email: "auth-test@example.com",
   created_at: "2026-12-05T00:00:00Z",
 };

 const credentials = {
   email: user.email,
   password: "ExampleTest123!",
 };

 function configure() {
   vi.stubEnv("NODE_ENV", "test");
   vi.stubEnv("VERCEL", "");
   vi.stubEnv("FOOTBALL_API_BASE_URL", backend);
 }

 function post(path: string, body?: unknown) {
   return new Request(`${origin}/api/auth/${path}`, {
     method: "POST",
     headers: {
       Origin: origin,
       "X-GoalStats-CSRF": "1",
       "Content-Type": "application/json",
     },
     body: body === undefined
       ? undefined
       : JSON.stringify(body),
   });
 }

 afterEach(() => {
   vi.unstubAllEnvs();
   vi.resetAllMocks();
 });

 it("registers a new user", async () => {
   configure();

   vi.mocked(request).mockResolvedValue({
     data: user,
     status: 201,
     mediaType: "application/json",
     location: null,
   });

   const response = await POST(
     post("register", credentials),
     context("register")
   );

   expect(response.status).toBe(201);
   expect(await response.json()).toEqual(user);

   expect(request).toHaveBeenCalledWith(
     `${backend}/api/v1/auth/register`,
     expect.objectContaining({
       method: "POST",
       body: credentials,
     })
   );
 });

 it("logs in and forwards the session cookie", async () => {
   configure();

   vi.mocked(request).mockResolvedValue({
     data: user,
     status: 200,
     mediaType: "application/json",
     location: null,
     setCookies: [
       "goalstats_session=test-token; HttpOnly; SameSite=Lax; Path=/api/v1",
       "unrelated_cookie=test; Path=/",
     ],
   });

   const response = await POST(
     post("login", credentials),
     context("login")
   );

   expect(response.status).toBe(200);

   const cookie = response.headers.get("set-cookie");

   expect(cookie).toContain("goalstats_session=test-token");
   expect(cookie).toContain("HttpOnly");
   expect(cookie).toContain("SameSite=Lax");
   expect(cookie).toContain("Path=/api");
   expect(cookie).not.toContain("Path=/api/v1");
   expect(cookie).not.toContain("unrelated_cookie");
   expect(response.headers.get("cache-control")).toBe("no-store");
 });

 it("rejects incorrect login credentials", async () => {
   configure();

   vi.mocked(request).mockRejectedValue(
     new ApiError("http", 401)
   );

   const response = await POST(
     post("login", credentials),
     context("login")
   );

   expect(response.status).toBe(401);
   expect(await response.json()).toMatchObject({
     detail: "Invalid email or password.",
   });
 });

 it("rejects duplicate registration", async () => {
   configure();

   vi.mocked(request).mockRejectedValue(
     new ApiError("http", 409)
   );

   const response = await POST(
     post("register", credentials),
     context("register")
   );

   expect(response.status).toBe(409);
 });

 it("retrieves the authenticated user", async () => {
   configure();

   vi.mocked(request).mockResolvedValue({
     data: user,
     status: 200,
     mediaType: "application/json",
     location: null,
   });

   const response = await GET(
     new Request(`${origin}/api/auth/me`, {
       headers: {
         Cookie: "goalstats_session=test-token; other_cookie=private",
       },
     }),
     context("me")
   );

   expect(response.status).toBe(200);
   expect(await response.json()).toEqual(user);

   expect(request).toHaveBeenCalledWith(
     `${backend}/api/v1/auth/me`,
     expect.objectContaining({
       method: "GET",
       headers: {
         Cookie: "goalstats_session=test-token",
       },
     })
   );
 });

 it("rejects unauthenticated users", async () => {
   configure();

   vi.mocked(request).mockRejectedValue(
     new ApiError("http", 401)
   );

   const response = await GET(
     new Request(`${origin}/api/auth/me`),
     context("me")
   );

   expect(response.status).toBe(401);
 });

 it("logs out and clears the session cookie", async () => {
   configure();

   vi.mocked(request).mockResolvedValue({
     data: { message: "Logged out successfully." },
     status: 200,
     mediaType: "application/json",
     location: null,
     setCookies: [
       "goalstats_session=; Max-Age=0; HttpOnly; Path=/api/v1",
     ],
   });

   const response = await POST(
     new Request(`${origin}/api/auth/logout`, {
       method: "POST",
       headers: {
         Origin: origin,
         "X-GoalStats-CSRF": "1",
         Cookie: "goalstats_session=test-token",
       },
     }),
     context("logout")
   );

   expect(response.status).toBe(200);
   expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
   expect(response.headers.get("set-cookie")).toContain("Path=/api");

   expect(request).toHaveBeenCalledWith(
     `${backend}/api/v1/auth/logout`,
     expect.objectContaining({
       method: "POST",
       body: undefined,
       headers: {
         "X-GoalStats-CSRF": "1",
         Cookie: "goalstats_session=test-token",
       },
     })
   );
 });

 it("rejects cross-origin requests", async () => {
   configure();

   const response = await POST(
     new Request(`${origin}/api/auth/login`, {
       method: "POST",
       headers: {
         Origin: "https://untrusted.example.com",
         "Content-Type": "application/json",
       },
       body: JSON.stringify(credentials),
     }),
     context("login")
   );

   expect(response.status).toBe(403);
   expect(request).not.toHaveBeenCalled();
 });

 it("rejects unknown authentication endpoints", async () => {
   configure();

   const response = await GET(
     new Request(`${origin}/api/auth/unknown`),
     context("unknown")
   );

   expect(response.status).toBe(404);
   expect(request).not.toHaveBeenCalled();
 });

 it("rejects unsupported methods", async () => {
   configure();

   const response = await GET(
     new Request(`${origin}/api/auth/login`),
     context("login")
   );

   expect(response.status).toBe(405);
   expect(request).not.toHaveBeenCalled();
 });
