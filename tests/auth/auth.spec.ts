import { test, expect, type APIRequestContext, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const fixture = JSON.parse(readFileSync(process.env.AUTH_TEST_FIXTURE!, "utf8"));
const password = "A focused authentication password!";
const headers = {Origin: process.env.APP_TEST_BASE_URL!, "X-GoalStats-CSRF": "1"};
async function capture(page: Page, file: string, fullPage = true) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    (document.activeElement as HTMLElement | null)?.blur();
    window.scrollTo(0, 0);
  });
  // Exclude development-tool chrome from artifacts, as in normalized view captures.
  await page.addStyleTag({content: "nextjs-portal { display:none !important }"});
  await page.screenshot({path: `${process.env.AUTH_TEST_ARTIFACTS}/${file}`, fullPage});
}
async function account(request: APIRequestContext, email: string) {
  expect((await request.post("/api/auth/register", {headers, data: {email, password}})).status()).toBe(201);
  expect((await request.post("/api/auth/login", {headers, data: {email, password}})).status()).toBe(200);
}
async function uiLogin(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", {exact: true}).fill(password);
  await page.getByRole("button", {name: "Log in →"}).click();
  await expect(page.getByRole("button", {name: "Log out"})).toBeVisible();
}

test("guest register login refresh logout and password controls at mobile widths", async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto("/register");
  await expect(page.getByRole("heading", {name: "Create an account"})).toBeVisible();
  await page.getByLabel("Email address").fill("ui@example.test");
  await page.getByLabel("Password", {exact: true}).fill(password);
  await page.getByLabel("Confirm password", {exact: true}).fill(password);
  const reveal = page.locator('button[aria-controls="password"]');
  await reveal.click();
  await expect(page.getByLabel("Password", {exact: true})).toHaveAttribute("type", "text");
  await expect(reveal).toHaveAttribute("aria-pressed", "true");
  await reveal.click();
  await expect(page.getByLabel("Password", {exact: true})).toHaveAttribute("type", "password");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({width, height: 900});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const input = await page.getByLabel("Password", {exact: true}).boundingBox();
    const button = await reveal.boundingBox();
    expect(button!.x + button!.width).toBeLessThanOrEqual(input!.x + input!.width);
    expect(button!.height).toBeGreaterThanOrEqual(44);
    await capture(page, `register-${width}.png`);
  }
  await page.getByRole("button", {name: /Create account/}).click();
  await expect(page).toHaveURL(/\/login/);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({width, height: 900});
    await expect(page.getByRole("heading", {name: "Welcome back"})).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await capture(page, `login-${width}.png`);
  }
  await uiLogin(page, "ui@example.test");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({width, height: 900});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.getByRole("button", {name: "Log out"})).toBeVisible();
    await capture(page, `account-${width}.png`, false);
  }
  const cookies = await page.context().cookies();
  expect(cookies.filter(c => c.name === "goalstats_session")).toEqual([expect.objectContaining({path: "/api", httpOnly: true, sameSite: "Lax"})]);
  await page.reload();
  await expect(page.getByText("ui@example.test", {exact: true})).toBeVisible();
  await page.evaluate(() => {sessionStorage.setItem("goalstats-pending-save", '{"kind":"create"}'); sessionStorage.setItem("goalstats-current-prediction", "private");});
  await page.getByRole("button", {name: "Log out"}).click();
  await expect(page.locator("header.application-header").getByRole("link", {name: "Log in", exact: true})).toBeVisible();
  expect(await page.evaluate(() => [sessionStorage.getItem("goalstats-pending-save"), sessionStorage.getItem("goalstats-current-prediction")])).toEqual([null, null]);
  expect((await page.request.get("/api/auth/me")).status()).toBe(401);
});

test("real gateways isolate users, reject ownerless records and protect calculations", async ({playwright}) => {
  const options = {baseURL: process.env.APP_TEST_BASE_URL};
  const a = await playwright.request.newContext(options), b = await playwright.request.newContext(options), guest = await playwright.request.newContext(options);
  try {
    const input = {...fixture.input}; delete input.title; delete input.match_id;
    const preview = {...input, extra_minute: 0, status: ""};
    expect((await guest.post("/api/football/predictions/preview", {headers, data: preview})).status()).toBe(401);
    expect((await guest.get("/api/football/scenarios")).status()).toBe(401);
    expect((await guest.post("/api/football/scenarios", {headers, data: fixture.input})).status()).toBe(401);
    await account(a, "owner-a@example.test"); await account(b, "owner-b@example.test");
    expect((await a.post("/api/football/predictions/preview", {headers, data: preview})).status()).toBe(200);
    const created = await a.post("/api/football/scenarios", {headers, data: fixture.input}); expect(created.status()).toBe(201);
    const scenario = await created.json();
    const saved = await a.post(`/api/football/scenarios/${scenario.scenario_id}/predictions`, {headers}); expect(saved.status()).toBe(201);
    const prediction = await saved.json();
    const bCreated = await b.post("/api/football/scenarios", {headers, data: {...fixture.input, title: "User B"}}); expect(bCreated.status()).toBe(201);
    const bScenario = await bCreated.json();
    for (const [actor, id] of [[a, bScenario.scenario_id], [b, scenario.scenario_id], [a, fixture.legacy_id], [b, fixture.legacy_id]] as const) {
      expect((await actor.get(`/api/football/scenarios/${id}`)).status()).toBe(404);
      expect((await actor.patch(`/api/football/scenarios/${id}`, {headers, data: {match_minute: 80}})).status()).toBe(404);
      expect((await actor.get(`/api/football/scenarios/${id}/predictions`)).status()).toBe(404);
      expect((await actor.post(`/api/football/scenarios/${id}/predictions`, {headers})).status()).toBe(404);
    }
    expect((await b.get(`/api/football/predictions/${prediction.prediction_id}`)).status()).toBe(404);
    for (const actor of [a, b]) expect((await actor.get(`/api/football/predictions/${fixture.legacy_prediction_id}`)).status()).toBe(404);
    expect((await a.get(`/api/football/predictions/${prediction.prediction_id}`)).status()).toBe(200);
    expect((await (await a.get("/api/football/scenarios")).json()).map((s: {scenario_id: number}) => s.scenario_id)).toEqual([scenario.scenario_id]);
    for (const unsafe of [{Origin: headers.Origin}, {...headers, Origin: "https://evil.test"}, {...headers, "X-Forwarded-Host": "evil.test"}]) {
      expect((await a.post("/api/football/scenarios", {headers: unsafe, data: fixture.input})).status()).toBe(403);
    }
    expect((await a.patch(`/api/football/scenarios/${scenario.scenario_id}`, {headers, data: {match_minute: 80}})).status()).toBe(200);
    expect((await a.post("/api/auth/logout", {headers})).status()).toBe(200);
    expect((await a.get(`/api/football/predictions/${prediction.prediction_id}`)).status()).toBe(401);
  } finally { await a.dispose(); await b.dispose(); await guest.dispose(); }
});

test("expiration clears private browser state and never replays pending writes", async ({page}) => {
  await account(page.request, "expire@example.test");
  await page.goto("/predictions");
  await expect(page.getByRole("button", {name: "Log out"})).toBeVisible();
  await page.evaluate(() => sessionStorage.setItem("goalstats-pending-save", '{"kind":"create"}'));
  execFileSync(process.env.AUTH_TEST_PYTHON!, ["scripts/auth/service.py", "expire", "expire@example.test"], {env: process.env});
  let writes = 0;
  page.on("request", request => { if (["POST", "PATCH"].includes(request.method()) && request.url().includes("/api/football/")) writes++; });
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.locator("header.application-header").getByRole("link", {name: "Log in", exact: true})).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem("goalstats-pending-save"))).toBeNull();
  await expect(page.getByText("Preview only. Log in to use this workspace.", {exact: true})).toBeVisible();
  expect(writes).toBe(0);
});

test("another tab account change clears the previous account's pending state", async ({page}) => {
  await account(page.request, "switch-a@example.test");
  const created = await page.request.post("/api/football/scenarios", {headers, data: {...fixture.input, title: "Private User A scenario"}});
  expect(created.status()).toBe(201);
  const scenario = await created.json();
  const generated = await page.request.post(`/api/football/scenarios/${scenario.scenario_id}/predictions`, {headers});
  expect(generated.status()).toBe(201);
  const prediction = await generated.json();
  await page.goto(`/predictions?prediction_id=${prediction.prediction_id}`);
  await expect(page.getByRole("heading", {level: 1})).toContainText("First");
  await expect(page.getByText("switch-a@example.test", {exact: true})).toBeVisible();
  await page.evaluate(() => sessionStorage.setItem("goalstats-pending-save", '{"kind":"create"}'));
  const other = await page.context().newPage();
  expect((await other.request.post("/api/auth/register", {headers, data: {email: "switch-b@example.test", password}})).status()).toBe(201);
  await uiLogin(other, "switch-b@example.test");
  await expect(page.getByText("switch-b@example.test", {exact: true})).toBeVisible();
  expect(await page.locator("body").textContent()).not.toContain("Private User A scenario");
  await page.bringToFront();
  await expect(page.getByRole("heading", {name: "No Prediction Loaded"})).toBeVisible();
  await expect(page.getByText("The requested football record was not found.", {exact: true})).toBeVisible();
  expect(await page.locator("body").textContent()).not.toContain("Private User A scenario");
  expect((await page.request.get(`/api/football/predictions/${prediction.prediction_id}`)).status()).toBe(404);
  expect(await page.evaluate(() => sessionStorage.getItem("goalstats-pending-save"))).toBeNull();
  await other.close();
});


test("a lost real generation response survives refresh without replaying a write", async ({page}) => {
  await account(page.request, "uncertain@example.test");
  await page.goto("/predictions");
  await expect(page.getByRole("button", {name: "Log out"})).toBeVisible();
  const input = {...fixture.input, extra_minute: 0, status: ""}; delete input.title; delete input.match_id;
  const response = await page.request.post("/api/football/predictions/preview", {headers, data: input});
  expect(response.status()).toBe(200);
  const output = await response.json();
  await page.evaluate(({input, output}) => sessionStorage.setItem("goalstats-current-prediction", JSON.stringify({version: 2, kind: "preview", input, output})), {input, output});
  await page.reload();
  let writes = 0;
  page.on("request", request => { if (["POST", "PATCH"].includes(request.method()) && request.url().includes("/api/football/")) writes++; });
  let id = 0;
  await page.route("**/api/football/scenarios/*/predictions", async route => {
    if (route.request().method() !== "POST") return route.continue();
    const committed = await route.fetch();
    expect(committed.status()).toBe(201);
    id = (await committed.json()).scenario_id;
    await route.abort("failed");
  });
  await page.getByRole("button", {name: "Save new scenario and prediction"}).click();
  await expect(page.getByText(/Generation outcome is uncertain/)).toBeVisible();
  expect(writes).toBe(2);
  expect((await (await page.request.get(`/api/football/scenarios/${id}/predictions`)).json())).toHaveLength(1);
  await page.reload();
  await expect(page.getByText(/A prediction generation may have completed/)).toBeVisible();
  expect(writes).toBe(2);
  expect(JSON.parse((await page.evaluate(() => sessionStorage.getItem("goalstats-pending-save")))!)).toEqual({kind: "generate", scenario_id: id});
  await capture(page, "uncertain-recovery.png");
});
