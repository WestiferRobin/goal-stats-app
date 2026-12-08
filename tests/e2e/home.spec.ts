import { expect, test } from "@playwright/test";

// This isolated suite stubs football data and runs without a backend. Account transitions
// and service failures are exercised against the real service in tests/auth.
test.beforeEach(async ({ page }) => {
  await page.route("**/api/auth/me", route => {
    expect(route.request().method()).toBe("GET");
    return route.fulfill({status: 401, json: {detail: "Authentication is required."}});
  });
});

const homeHeading = "Every match has a story. Make sense of yours.";
test("Home retains its hero and feature cards without football or legacy requests", async ({ page }) => {
  const calls: string[] = [], errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route(/\/(?:items|actions)(?:[/?]|$)|\/api\//, async route => {
    if (new URL(route.request().url()).pathname === "/api/auth/me") {
      expect(route.request().method()).toBe("GET");
      return route.fulfill({status: 401, json: {detail: "Authentication is required."}});
    }
    calls.push(route.request().url()); await route.abort();
  });
  await page.goto("/?item=invalid");
  await expect(page).toHaveTitle("GoalStats");
  await expect(page.getByRole("heading", { level: 1, name: homeHeading })).toBeVisible();
  for (const title of ["Match Analysis", "Match Predictions", "Team Exploration", "Analytics"]) await expect(page.getByRole("heading", { level: 2, name: title, exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore Matches", exact: true })).toHaveAttribute("href", "/matches");
  await expect(page.getByRole("link", { name: "View Predictions", exact: true })).toHaveAttribute("href", "/predictions");
  await expect(page.locator("form")).toHaveCount(0);
  expect(calls).toEqual([]); expect(errors).toEqual([]);
});
test("navigation reaches each product view and returns to Home", async ({ page }) => {
  const calls: string[] = [];
  await page.route("**/api/football/**", async route => {
    const request = route.request(); const path = new URL(request.url()).pathname;
    expect(request.method()).toBe("GET");
    expect(["/api/football/catalog/teams", "/api/football/catalog/competitions", "/api/football/catalog/matches", "/api/football/scenarios"]).toContain(path);
    calls.push(path); await route.fulfill({ json: [] });
  });
  for (const [name, path, heading] of [["Matches", "/matches", "Build Your Match Scenario"], ["Predictions", "/predictions", "No Prediction Loaded"], ["Teams", "/teams", "Two teams. One clear comparison."], ["Analytics", "/analytics", "Explore the shape of a match"]]) {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Product views" }).getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Goal Stats", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: homeHeading })).toBeVisible();
  }
  expect(calls).toContain("/api/football/catalog/teams");
});
test("hero calls to action navigate to the existing workflows", async ({ page }) => {
  await page.route("**/api/football/**", route => route.fulfill({ json: [] }));
  for (const [name, path] of [["Explore Matches", "/matches"], ["View Predictions", "/predictions"], ["Build Match Scenario →", "/matches"], ["Explore Analytics", "/analytics"]]) {
    await page.goto("/"); await page.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  }
});
test("serves the built GoalStats icon", async ({ page }) => {
  await page.goto("/"); const icon = await page.locator('link[rel="icon"][type="image/svg+xml"]').getAttribute("href");
  expect(icon).toBeTruthy(); const response = await page.request.get(icon!);
  expect(response.status()).toBe(200); expect(response.headers()["content-type"]).toContain("image/svg+xml"); expect(await response.text()).toContain("<svg");
});
for (const width of [320, 375, 768, 1280]) {
  test(`Home at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 }); await page.goto("/");
    await expect(page.getByRole("heading", { name: homeHeading })).toBeInViewport();
    await expect(page.getByRole("link", { name: "Explore Matches", exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("all eight pages compose the shared shell with read-only account checks and no mutation requests", async ({ page }) => {
  await page.route("**/api/football/**", async route => {
    expect(route.request().method()).toBe("GET");
    await route.fulfill({ json: [] });
  });
  for (const path of ["/", "/matches", "/teams", "/predictions", "/analytics", "/about", "/blog", "/project"]) {
    // Wait for the client account check, not unrelated image downloads, before inspecting the shell.
    await Promise.all([
      page.waitForResponse(response => new URL(response.url()).pathname === "/api/auth/me" && response.request().method() === "GET"),
      page.goto(path, {waitUntil: "domcontentloaded"}),
    ]);
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("banner")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
    const nav = page.getByRole("navigation", { name: "Product views" });
    await expect(nav.getByRole("link")).toHaveCount(8);
    await expect(nav.locator('[aria-current="page"]')).toHaveAttribute("href", path);
    await expect(page.getByRole("contentinfo").getByRole("link", { name: "Project" })).toHaveAttribute("href", "/project");
    await expect(page.getByRole("button", {name: "Sign in"})).toHaveCount(0);
  }
});


test("Home supports keyboard entry, readable enlarged text and reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Build Match Scenario →", exact: true })).toBeFocused();
  const links = page.getByRole("navigation", { name: "Product views" }).getByRole("link");
  for (const link of await links.all()) {
    const box = await link.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
  await page.evaluate(() => document.documentElement.style.fontSize = "200%");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole("link", { name: "Learn More" })).toBeVisible();
  expect(await page.getByRole("link", { name: "Explore Matches", exact: true }).evaluate(el => parseFloat(getComputedStyle(el).transitionDuration))).toBeLessThan(.01);
});

for (const width of [1440, 768, 390, 320]) {
  test(`shared foundation geometry and pagination at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
    await page.goto('/');
    await expect(page.getByRole('navigation',{name:'Product views'}).getByRole('link')).toHaveCount(8);
    await expect(page.locator('.brand-link img')).toHaveAttribute('src','/images/goalstats-flaming-ball.svg');
    // Shared CSS contract fixture; React section lifecycle/keyboard behavior is covered by component tests.
    await page.locator('main').evaluate(main => {
      main.innerHTML = `<section class="feature-workspace feature-workspace-with-sidebar"><div class="workspace-content"><section class="workspace-panel workspace-scroll" aria-label="Evidence" tabindex="0">${'<p>Long evidence content with retained controls.</p>'.repeat(80)}<button>Last action</button></section></div><aside class="workspace-sidebar">Context</aside></section><nav aria-label="Prediction history pages" class="goalstats-pagination"><button>Previous predictions</button><span>Prediction page 1</span><button>Next predictions</button></nav>`;
    });
    const metrics=await page.evaluate(()=>{
      const panel=document.querySelector('.workspace-scroll')!, label=document.querySelector('.goalstats-pagination span')!;
      const r=document.createRange();r.selectNodeContents(label);
      return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,overflow:getComputedStyle(panel).overflowY,scroll:panel.scrollHeight,client:panel.clientHeight,labelLines:r.getClientRects().length};
    });
    expect(metrics.scrollWidth).toBeLessThanOrEqual(width);expect(metrics.labelLines).toBe(1);
    if(width>=1024){expect(metrics.overflow).toBe('auto');expect(metrics.scroll).toBeGreaterThan(metrics.client);}else{expect(metrics.overflow).toBe('visible');expect(metrics.scroll).toBeLessThanOrEqual(metrics.client+1);}
    await page.getByRole('button',{name:'Last action'}).focus();await expect(page.getByRole('button',{name:'Last action'})).toBeFocused();
    await expect(page.getByRole('button',{name:'Last action'})).toBeInViewport();
    await page.getByRole('button',{name:'Next predictions'}).focus();await expect(page.getByRole('button',{name:'Next predictions'})).toBeInViewport();
  });
}

test('Matches retries competition/history reads in place and announces validation without writes',async({page})=>{
 // This case exercises protected controls; retain guest fixtures for public-page cases.
 await page.route('**/api/auth/me', route => route.fulfill({json:{user_id:1,email:'fixture@example.test',created_at:'2026-12-07T00:00:00Z'}}));
 const teams=[1,2].map((id)=>({team_id:id,name:id===1?'China':'Norway',category:'women_senior_national',offense:null,defense:null,form:null,star_power:null,clutch:null,fifa_rank:null,ranking_date:null,prediction_ready:false}));
 let competitions=0,history=0,competitionUnavailable=true,historyUnavailable=true;const methods:string[]=[];
 await page.route('**/api/football/**',async route=>{
  methods.push(route.request().method());const path=new URL(route.request().url()).pathname;
  if(path.endsWith('/teams'))return route.fulfill({json:teams});
  if(path.endsWith('/competitions')){competitions++;return competitionUnavailable?route.fulfill({status:503,json:{detail:'Competition unavailable'}}):route.fulfill({json:[]});}
  history++;return historyUnavailable?route.fulfill({status:503,json:{detail:'History unavailable'}}):route.fulfill({json:[]});
 });
 await page.goto('/matches');await expect(page.getByRole('button',{name:'Generate Preview →'})).toBeEnabled();
 await page.getByRole('combobox',{name:'Team 1',exact:true}).selectOption('1');await page.getByRole('spinbutton',{name:'Minute',exact:true}).fill('61');
 await page.getByRole('tab',{name:'Historical results'}).click();const competitionReads=competitions;competitionUnavailable=false;await page.getByRole('button',{name:'Retry competitions'}).click();await expect(page.getByRole('combobox',{name:'Competition edition'})).toBeEnabled();
 const historyReads=history;historyUnavailable=false;await page.getByRole('button',{name:'Retry historical matches'}).click();await expect(page.getByText(/No historical matches on this page/)).toBeVisible();
 await page.getByRole('tab',{name:'Build scenario'}).click();await expect(page.getByRole('spinbutton',{name:'Minute',exact:true})).toHaveValue('61');
 await page.getByRole('combobox',{name:'Team 2',exact:true}).selectOption('1');
 for(const input of await page.getByRole('spinbutton').all())if(await input.inputValue()==='')await input.fill('70');
 await page.getByRole('button',{name:'Generate Preview →'}).click();const alert=page.getByRole('alert').filter({hasText:'must be different'});await expect(alert).toBeFocused();
 expect((await alert.boundingBox())!.y).toBeGreaterThanOrEqual((await page.getByRole('banner').boundingBox())!.height);
 const id=await page.getByRole('combobox',{name:'Team 1',exact:true}).getAttribute('id');await page.locator(`label[for="${id}"]`).click();await expect(page.getByRole('combobox',{name:'Team 1',exact:true})).toBeFocused();
 expect(methods.every(method=>method==='GET')).toBe(true);expect(competitions).toBe(competitionReads+1);expect(history).toBe(historyReads+1);
});

for (const width of [1440, 768, 390, 320]) test(`sticky shared header and clearance across eight views at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 });
  await page.route('**/api/football/**', route => route.fulfill({ json: [] }));
  for (const [name, path] of [['Home','/'],['Matches','/matches'],['Teams','/teams'],['Predictions','/predictions'],['Analytics','/analytics'],['About','/about'],['Blog','/blog'],['Project','/project']]) {
    await page.goto(path); // The assertions below wait for the required rendered state.
    const header = page.getByRole('banner');
    await expect(header).toHaveCSS('position', 'sticky'); await expect(header).toHaveCSS('z-index', '20');
    await expect(header.getByRole('link', { name, exact: true })).toHaveAttribute('aria-current', 'page');
    await expect.poll(() => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) - document.querySelector('header')!.getBoundingClientRect().height)).toBeCloseTo(12, 2);
    const initial = await header.boundingBox();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    expect((await header.boundingBox())!.y).toBeCloseTo(0);
    expect((await header.boundingBox())!.height).toBe(initial!.height);
    expect((await header.boundingBox())!.x).toBe(0);
    expect((await header.boundingBox())!.width).toBe(width);
    await expect(header).toHaveCSS('background-color', 'rgb(8, 15, 28)');
    expect(await header.evaluate(el => {
      const r=el.getBoundingClientRect();
      return [1, document.documentElement.clientWidth-2].every(x =>
        [r.top+1, r.top+r.height/2, r.bottom-2].every(y => el.contains(document.elementFromPoint(x,y))));
    })).toBe(true);
    await page.screenshot({path:`artifacts/header-full-width/scrolled-${name.toLowerCase()}-${width}.png`});
    expect(await header.evaluate(el => { const r=el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+10)); })).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await header.getByRole('link',{name:'Goal Stats',exact:true}).focus();
    await page.keyboard.press('Shift+Tab'); await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
    await page.keyboard.press('Enter'); await expect(page.getByRole('main')).toBeFocused();
    expect((await page.getByRole('main').boundingBox())!.y).toBeGreaterThanOrEqual((await header.boundingBox())!.height);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => {
      const active=document.activeElement!, header=document.querySelector('header')!;
      return header.contains(active) || active.getBoundingClientRect().top >= header.getBoundingClientRect().bottom;
    })).toBe(true);
    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() => {
      const active=document.activeElement!, header=document.querySelector('header')!;
      return header.contains(active) || active.getBoundingClientRect().top >= header.getBoundingClientRect().bottom;
    })).toBe(true);
  }
  await page.evaluate(() => {
    const controls=document.createElement('div'); controls.className='account-controls';
    controls.innerHTML='<button>Representative account control</button><button>Account menu</button>';
    document.querySelector('header')!.append(controls);
    document.documentElement.style.fontSize='150%';
  });
  await expect.poll(() => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)-document.querySelector('header')!.getBoundingClientRect().height)).toBeCloseTo(12, 2);
});

test('file-based favicon serves the exact approved pink logo', async ({page, request}) => {
  await page.goto('/');
  const icons = page.locator('link[rel="icon"]'); await expect(icons).toHaveCount(1);
  const response = await request.get((await icons.getAttribute('href'))!);
  expect(response.status()).toBe(200); expect(response.headers()['content-type']).toContain('image/svg+xml');
  const approved = await request.get('/images/goalstats-flaming-ball.svg');
  expect(await response.body()).toEqual(await approved.body());
  expect((await request.get('/icon.svg')).status()).toBe(200);
});
