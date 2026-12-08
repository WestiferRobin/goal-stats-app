import { test, expect, type Page } from "@playwright/test";

const views = ["matches", "teams", "predictions", "analytics"] as const;
const widths = [1440, 768, 390, 320];
const headers = {Origin: process.env.APP_TEST_BASE_URL!, "X-GoalStats-CSRF": "1"};
const password = "Workspace boundary regression password!";
async function login(page: Page, email: string) {
  expect((await page.request.post("/api/auth/register", {headers, data: {email, password}})).status()).toBe(201);
  expect((await page.request.post("/api/auth/login", {headers, data: {email, password}})).status()).toBe(200);
}
async function shell(page: Page) {
  await expect(page.locator("header.application-header")).toBeVisible();
  await expect(page.locator("footer")).toBeVisible();
  await expect(page.locator("main h1")).toBeVisible();
  expect(await page.locator("main h1").evaluate(el => !!el.closest("[data-protected-workspace]"))).toBe(false);
}
for (const mode of ["guest", "authenticated"] as const) for (const view of views) for (const width of widths) {
  test(`${mode} ${view} ${width}: workspace presentation and focus boundary`, async ({page}, info) => {
    await page.setViewportSize({width, height: 900});
    if (mode === "authenticated") await login(page, `boundary-${view}-${width}@example.test`);
    await page.goto(`/${view}`, {waitUntil: "domcontentloaded"});
    const workspace = page.locator("[data-protected-workspace]");
    await expect(page.locator("[data-access-state]")).toHaveAttribute("data-access-state", mode);
    await shell(page);
    if (view === "teams") await expect(workspace.locator("select").first().locator("option")).toHaveCount(2);
    if (view === "matches") await expect(workspace.locator("select").first().locator("option")).toHaveCount(3);
    const headingY = await page.locator("main h1").evaluate(el => el.getBoundingClientRect().y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (mode === "guest") {
      await expect(workspace).toHaveAttribute("inert", "");
      expect(await workspace.evaluate(el => Number(getComputedStyle(el).opacity))).toBe(.45);
      const prompt = page.locator(".workspace-access-prompt");
      expect((await prompt.boundingBox())!.height).toBeLessThan(150);
      for (const name of ["Log in", "Register"]) {
        const action = prompt.getByRole("link", {name, exact: true});
        await action.focus(); await expect(action).toBeFocused();
        expect(await action.evaluate(el => !!el.closest("[inert]"))).toBe(false);
      }
      const candidates = workspace.locator("a,button,input,select,textarea,summary,[tabindex]");
      for (const candidate of await candidates.all()) {
        await candidate.evaluate(el => (el as HTMLElement).focus());
        expect(await workspace.evaluate(el => el.contains(document.activeElement))).toBe(false);
      }
      await page.locator(".skip-link").focus();
      for (let i = 0; i < 35; i++) {
        await page.keyboard.press("Tab");
        expect(await workspace.evaluate(el => el.contains(document.activeElement))).toBe(false);
      }
      await page.evaluate(() => { (document.activeElement as HTMLElement)?.blur(); window.scrollTo({top: 0, behavior: "instant"}); });
      const before = await workspace.innerHTML();
      for (const candidate of await candidates.all()) {
        const box = await candidate.boundingBox();
        if (box && box.y > (await page.locator("header.application-header").boundingBox())!.height && box.y + box.height < 900) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      }
      await page.keyboard.press("Enter");
      await page.keyboard.press("Space");
      expect(await workspace.innerHTML()).toBe(before);
      await expect(page).toHaveURL(new RegExp(`/${view}$`));
    } else {
      await expect(workspace).not.toHaveAttribute("inert");
      expect(await workspace.evaluate(el => Number(getComputedStyle(el).opacity))).toBe(1);
      await expect(page.locator(".workspace-access-prompt")).toHaveCount(0);
      await expect(page.getByRole("button", {name: "Log out", exact: true})).toBeVisible();
    }
    // Capture a fresh settled viewport after the deliberate focus/scroll stress above.
    await page.reload({waitUntil: "domcontentloaded"});
    await expect(page.locator("[data-access-state]")).toHaveAttribute("data-access-state", mode);
    await shell(page);
    if (view === "teams") await expect(workspace.locator("select").first().locator("option")).toHaveCount(2);
    if (view === "matches") await expect(workspace.locator("select").first().locator("option")).toHaveCount(3);
    await page.evaluate(async () => { await document.fonts.ready; (document.activeElement as HTMLElement)?.blur(); window.scrollTo({top: 0, behavior: "instant"}); });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await page.addStyleTag({content: "nextjs-portal { display:none !important }"});
    await expect.poll(() => page.locator("header.application-header").evaluate(el => el.getBoundingClientRect().y)).toBe(0);
    await page.screenshot({path: `${process.env.AUTH_TEST_ARTIFACTS}/workspace-${mode}-${view}-${width}.png`, fullPage: true});
    await info.attach("layout", {body: JSON.stringify({mode, view, width, headingY}), contentType: "application/json"});
  });
}
for (const view of views) {
  test(`${view}: delayed verification, unavailable revalidation and recovery retain public chrome`, async ({page}) => {
    await login(page, `states-${view}@example.test`);
    let release!: () => void;
    const delayed = new Promise<void>(resolve => {release = resolve;});
    await page.route("**/api/auth/me", async route => {await delayed; await route.continue();});
    await page.goto(`/${view}`, {waitUntil: "domcontentloaded"});
    await expect(page.locator("[data-access-state]")).toHaveAttribute("data-access-state", "verifying");
    await shell(page);
    await expect(page.locator("[data-protected-workspace]")).toHaveAttribute("inert", "");
    const headingY = await page.locator("main h1").evaluate(el => el.getBoundingClientRect().y);
    release();
    await expect(page.locator("[data-access-state]")).toHaveAttribute("data-access-state", "authenticated");
    expect(await page.locator("main h1").evaluate(el => el.getBoundingClientRect().y)).toBe(headingY);
    await page.unroute("**/api/auth/me");
    await page.evaluate(() => sessionStorage.setItem("goalstats-current-prediction", "private-marker"));
    await page.route("**/api/auth/me", route => route.fulfill({status: 503, json: {detail: "Owned regression fault"}}));
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect(page.locator("[data-access-state]")).toHaveAttribute("data-access-state", "unavailable");
    await shell(page);
    await expect(page.locator("[data-protected-workspace]")).toHaveAttribute("inert", "");
    expect(await page.evaluate(() => sessionStorage.getItem("goalstats-current-prediction"))).toBeNull();
    await page.unroute("**/api/auth/me");
    await page.getByRole("button", {name: "Retry account check"}).click();
    await expect(page.locator("[data-access-state]")).toHaveAttribute("data-access-state", "authenticated");
    await shell(page);
  });
}

test("signed-in account navigation exists across all ten views including authentication forms", async ({page}) => {
  await login(page, "ten-views-boundary@example.test");
  for (const path of ["/", "/about", "/blog", "/project", "/login", "/register", ...views.map(v => `/${v}`)]) {
    await page.goto(path, {waitUntil: "domcontentloaded"});
    await expect(page.locator("header.application-header").getByRole("button", {name: "Log out", exact: true})).toBeVisible();
    if (["/login", "/register"].includes(path)) await expect(page.getByRole("link", {name: "Return to workspace"})).toBeVisible();
  }
});

test("touch cannot activate a guest disclosure or functional link", async ({browser}) => {
  const context = await browser.newContext({baseURL: process.env.APP_TEST_BASE_URL, viewport: {width: 390, height: 844}, hasTouch: true});
  try {
    const page = await context.newPage();
    for (const view of views) {
      await page.goto(`/${view}`, {waitUntil: "domcontentloaded"});
      await expect(page.locator("[data-access-state]")).toHaveAttribute("data-access-state", "guest");
      const workspace = page.locator("[data-protected-workspace]");
      const candidates = workspace.locator("summary,a,button[role=tab]");
      const selected = await workspace.locator("[role=tab][aria-selected=true]").allTextContents();
      for (const candidate of await candidates.all()) {
        if (!await candidate.isVisible()) continue;
        await candidate.evaluate(el => el.scrollIntoView({block: "center"}));
        const box = await candidate.boundingBox();
        if (box && box.y > (await page.locator("header.application-header").boundingBox())!.height && box.y + box.height < 844) await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      }
      await expect(workspace.locator("details[open]")).toHaveCount(0);
      expect(await workspace.locator("[role=tab][aria-selected=true]").allTextContents()).toEqual(selected);
      await expect(page).toHaveURL(new RegExp(`/${view}$`));
      expect(await workspace.evaluate(el => el.contains(document.activeElement))).toBe(false);
    }
  } finally {await context.close();}
});

for (const view of ["login", "register"]) test(`${view}: delayed guest verification preserves typed form inputs`, async ({page}) => {
  let release!: () => void;
  const delayed = new Promise<void>(resolve => {release = resolve;});
  await page.route("**/api/auth/me", async route => {await delayed; await route.continue();});
  await page.goto(`/${view}`, {waitUntil: "domcontentloaded"});
  await page.getByLabel("Email address").fill("retained@example.test");
  await page.getByLabel("Password", {exact: true}).fill(password);
  release();
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("goalstats-account"))).toBe("guest");
  await expect(page.getByLabel("Email address")).toHaveValue("retained@example.test");
  await expect(page.getByLabel("Password", {exact: true})).toHaveValue(password);
});

for (const view of views) test(`${view}: populated conditional controls stay inside the boundary and disappear on cross-tab logout`, async ({page}) => {
  await login(page, `populated-${view}@example.test`);
  const {readFileSync} = await import("node:fs");
  const fixture = JSON.parse(readFileSync(process.env.AUTH_TEST_FIXTURE!, "utf8"));
  const created = await page.request.post("/api/football/scenarios", {headers, data: {...fixture.input, title: `Private ${view} record`}});
  expect(created.status()).toBe(201);
  const scenario = await created.json();
  const generated = await page.request.post(`/api/football/scenarios/${scenario.scenario_id}/predictions`, {headers});
  expect(generated.status()).toBe(201);
  const prediction = await generated.json();
  const query = ["predictions", "analytics"].includes(view) ? `?prediction_id=${prediction.prediction_id}` : view === "matches" ? `?scenario_id=${scenario.scenario_id}` : "";
  await page.goto(`/${view}${query}`, {waitUntil: "domcontentloaded"});
  await expect(page.locator("[data-access-state]")).toHaveAttribute("data-access-state", "authenticated");
  if (view === "matches") await expect(page.getByText(`SAVED SCENARIO #${scenario.scenario_id}`, {exact: true})).toBeVisible();
  if (view === "predictions") await expect(page.locator("main h1")).toContainText("First");
  const workspace = page.locator("[data-protected-workspace]");
  const tabs = workspace.locator("[role=tablist]").first().getByRole("tab");
  await expect(tabs.first()).toBeVisible();
  expect(await tabs.count()).toBeGreaterThan(0);
  for (const tab of await tabs.all()) {
    await tab.click(); await expect(tab).toHaveAttribute("aria-selected", "true");
    for (const list of (await workspace.locator("[role=tablist]").all()).slice(1)) {
      if (!await list.isVisible()) continue;
      for (const nested of await list.getByRole("tab").all()) {
        await nested.click(); await expect(nested).toHaveAttribute("aria-selected", "true");
      }
    }
    const summaries = workspace.locator("summary:visible");
    for (const summary of await summaries.all()) {
      if (await summary.locator("..").getAttribute("open") === null) await summary.click();
      await expect(summary.locator("..")).toHaveAttribute("open", "");
    }
  }
  const outside = page.locator("main").locator("button,input,select,textarea,summary,[role=tab],[role=tabpanel],a");
  for (const control of await outside.all()) expect(await control.evaluate(el => !!el.closest("[data-protected-workspace]"))).toBe(true);
  const other = await page.context().newPage();
  await other.goto("/about", {waitUntil: "domcontentloaded"});
  await other.getByRole("button", {name: "Log out", exact: true}).click();
  await expect(page.locator("[data-access-state]")).toHaveAttribute("data-access-state", "guest");
  await expect(workspace).toHaveAttribute("inert", "");
  await shell(page);
  expect(await page.locator("body").textContent()).not.toContain(`Private ${view} record`);
  for (const control of await workspace.locator("a,button,input,select,textarea,summary,[tabindex]").all()) {
    await control.evaluate(el => (el as HTMLElement).focus());
    expect(await workspace.evaluate(el => el.contains(document.activeElement))).toBe(false);
  }
  await other.close();
});
