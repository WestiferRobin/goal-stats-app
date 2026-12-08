import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";

const features = ["/matches", "/teams", "/predictions", "/analytics"];
const headers = {Origin: process.env.APP_TEST_BASE_URL!, "X-GoalStats-CSRF": "1"};
const password = "Guest access regression password!";

test("all ten views retain public entry and four feature previews require login", async ({page, playwright}) => {
  const direct = await playwright.request.newContext({baseURL: "http://127.0.0.1:" + process.env.AUTH_TEST_SERVICE_PORT});
  try {
    expect((await direct.get("/api/v1/catalog/teams")).status()).toBe(200);
    expect((await direct.get("/api/v1/catalog/teams/1")).status()).toBe(401);
    expect((await direct.post("/api/v1/predictions/preview", {headers: {"X-GoalStats-CSRF": "1"}, data: {}})).status()).toBe(401);
  } finally { await direct.dispose(); }
  for (const path of ["/", "/about", "/blog", "/project", "/login", "/register", ...features]) {
    await page.goto(path, {waitUntil: "domcontentloaded"});
    await expect(page.locator("#main-content")).toBeVisible();
    await expect(page.locator("main")).toHaveCount(1);
    if (features.includes(path)) {
      await expect(page.locator(".workspace-access-prompt").getByRole("link", {name: "Log in", exact: true})).toBeVisible();
      await expect(page.locator("main fieldset").first()).toHaveAttribute("disabled", "");
      const controls = page.locator("main fieldset").first().locator("button, input, select, textarea");
      for (const control of await controls.all()) await expect(control).toBeDisabled();
      expect((await page.request.get("/api/football/catalog/teams")).status()).toBe(200);
      await page.screenshot({path: `${process.env.AUTH_TEST_ARTIFACTS}/guest-${path.slice(1)}.png`, fullPage: true});
    } else {
      await expect(page.locator(".workspace-access-prompt").getByRole("link", {name: "Log in", exact: true})).toHaveCount(0);
    }
  }
  for (const path of ["/catalog/teams/1", "/catalog/matches/1", "/catalog/matches?offset=50", "/scenarios"]) {
    expect((await page.request.get("/api/football" + path)).status()).toBe(401);
  }
  for (const path of ["/predictions/preview", "/competitions/simulate", "/evaluations/backtests"]) {
    expect((await page.request.post("/api/football" + path, {headers, data: {}})).status()).toBe(401);
  }
  await page.goto("/predictions", {waitUntil: "domcontentloaded"});
  await page.locator("[data-protected-workspace] a[href=\"/matches?preview=1\"]").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/predictions$/);
  expect(await page.locator("[data-protected-workspace]").evaluate(el => el.contains(document.activeElement))).toBe(false);
  await page.locator(".workspace-access-prompt").getByRole("link", {name: "Log in", exact: true}).click();
  await expect(page).toHaveURL(/\/login/);
});

test("authenticated controls unlock and expiry and logout restore all four restrictions", async ({page}) => {
  const email = "guest-policy@example.test";
  expect((await page.request.post("/api/auth/register", {headers, data: {email, password}})).status()).toBe(201);
  const login = async () => expect((await page.request.post("/api/auth/login", {headers, data: {email, password}})).status()).toBe(200);
  await login();
  for (const path of features) {
    await page.goto(path, {waitUntil: "domcontentloaded"});
    await expect(page.getByRole("button", {name: "Log out"})).toBeVisible();
    await expect(page.locator("main fieldset").first()).not.toHaveAttribute("disabled");
    await expect(page.locator(".workspace-access-prompt").getByRole("link", {name: "Log in", exact: true})).toHaveCount(0);
  }
  await page.goto("/teams", {waitUntil: "domcontentloaded"});
  execFileSync(process.env.AUTH_TEST_PYTHON!, ["scripts/auth/service.py", "expire", email], {env: process.env});
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.locator(".workspace-access-prompt").getByRole("link", {name: "Log in", exact: true})).toBeVisible();
  await expect(page.locator("main fieldset").first()).toHaveAttribute("disabled", "");
  for (const path of features) {
    await page.goto(path, {waitUntil: "domcontentloaded"});
    await expect(page.locator("main fieldset").first()).toHaveAttribute("disabled", "");
  }
  await login();
  await page.goto("/teams", {waitUntil: "domcontentloaded"});
  await expect(page.getByRole("button", {name: "Log out"})).toBeVisible();
  const other = await page.context().newPage();
  await other.goto("/matches", {waitUntil: "domcontentloaded"});
  await expect(other.locator("main fieldset").first()).not.toHaveAttribute("disabled");
  await page.getByRole("button", {name: "Log out"}).click();
  await expect(other.locator(".workspace-access-prompt").getByRole("link", {name: "Log in", exact: true})).toBeVisible();
  await expect(other.locator("main fieldset").first()).toHaveAttribute("disabled", "");
  for (const path of features) {
    await page.goto(path, {waitUntil: "domcontentloaded"});
    await expect(page.locator("main fieldset").first()).toHaveAttribute("disabled", "");
  }
  await other.close();
});
