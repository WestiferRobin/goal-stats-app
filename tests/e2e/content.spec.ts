import { expect, test, type Page } from "@playwright/test";

async function expectShell(page: Page, path: string) {
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.getByRole("banner")).toHaveCount(1);
  await expect(page.getByRole("contentinfo")).toHaveCount(1);
  const nav = page.getByRole("navigation", { name: "Product views" });
  await expect(nav.getByRole("link")).toHaveCount(8);
  await expect(nav.locator('[aria-current="page"]')).toHaveAttribute("href", path);
}

// Abort and record unexpected API/external requests; static acceptance never needs a backend.
const testWithStaticNetwork = test.extend<{ staticNetwork: void }>({
  staticNetwork: [async ({ page, baseURL }, use) => {
    const unexpected: string[] = [], errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.origin === new URL(baseURL!).origin && url.pathname === "/api/auth/me") {
        expect(route.request().method()).toBe("GET");
        return route.fulfill({status: 401, json: {detail: "Authentication is required."}});
      }
      if (url.origin !== new URL(baseURL!).origin || url.pathname.startsWith("/api/")) {
        unexpected.push(url.href);
        await route.abort();
      } else await route.continue();
    });
    await use();
    expect(unexpected, "Static pages must not request feature APIs or external services").toEqual([]);
    expect(errors).toEqual([]);
  }, { auto: true }],
});

testWithStaticNetwork("Blog retains four nonempty reflections and working shared navigation", async ({ page }) => {
  const response = await page.goto("/blog");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "Behind the build" })).toBeVisible();
  await expectShell(page, "/blog");
  await expect(page.locator("article")).toHaveCount(4);
  for (const author of ["Esteban Naranjo", "Wesley Webb", "Nikita Bordbar", "Mehla Abebe"]) {
    await page.getByRole("tab", { name: author }).click();
    const article = page.getByRole("article").filter({ has: page.getByRole("heading", { name: author, exact: true }) });
    await expect(article).toHaveCount(1);
    await expect(article.locator("p").first()).toHaveText(/\S/);
    const reflection = article.locator("p").nth(1);
    await expect(reflection).toBeVisible();
    await expect(reflection).toHaveText(/\S/);
  }
  await page.getByRole("navigation", { name: "Product views" }).getByRole("link", { name: "Project", exact: true }).click();
  await expect(page).toHaveURL(/\/project$/);
  await expectShell(page, "/project");
  await page.getByRole("contentinfo").getByRole("link", { name: "Blog", exact: true }).click();
  await expect(page).toHaveURL(/\/blog$/);
  await expect(page.locator("article")).toHaveCount(4);
});

testWithStaticNetwork("Project retains its guide, documentation, diagram, anchor and credits", async ({ page }) => {
  const response = await page.goto("/project");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "Inside GoalStats" })).toBeVisible();
  await expectShell(page, "/project");
  await page.getByText("Project background and production architecture", {exact:true}).click();
  for (const name of [
    "Project Overview", "Production Architecture & Historical Catalog", "How Goal Stats Works",
    "How to Use Goal Stats", "Database Design", "ER Diagram & Normalization",
    "Database Relationships & Normalization", "Technology Stack & Implementation",
    "Phase 1 Deliverables", "Original Development & AI Assistance",
    "Current Progress & Next Steps", "Project Goals & Expected Outcomes",
  ]) {
    await selectProjectHeading(page, name);
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  await selectProjectHeading(page, "How to Use Goal Stats");
  const guide = page.getByRole("heading", { name: "How to Use Goal Stats", exact: true }).locator("xpath=ancestor::section[1]");
  await expect(guide.getByRole("listitem")).toHaveCount(10);
  for (const step of await guide.getByRole("listitem").all()) await expect(step).toHaveText(/\S/);
  await selectProjectHeading(page, "Database Design");
  const image = page.getByRole("img", { name: "Goal Stats Phase 1 Entity Relationship Diagram" });
  await image.scrollIntoViewIfNeeded();
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await selectProjectHeading(page, "Phase 1 Deliverables");
  await expect(page.getByRole("link", { name: "https://github.com/Estebansito1/RoadToTheFinal", exact: true })).toHaveAttribute("href", "https://github.com/Estebansito1/RoadToTheFinal");
  await page.getByRole("link", { name: "View Phase 1 Deliverables", exact: true }).click();
  await expect(page).toHaveURL(/\/project#phase-1-deliverables$/);
  await expect(page.getByRole("heading", { name: "Phase 1 Deliverables", exact: true })).toBeInViewport();
  await selectProjectHeading(page, "Database Design");
  await page.getByRole("link", { name: "Open full-size ER diagram", exact: true }).click();
  await expect(page).toHaveURL(/\/images\/goal-stats-er-diagram\.png$/);
});

testWithStaticNetwork("Project local deliverables and full-size diagram return usable resources", async ({ page, request }) => {
  await page.goto("/project");
  const resources = [
    ["Presentation", "/deliverables/goal-stats-phase1-presentation.pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation"],
    ["Database Product Overview & Instructions", "/deliverables/product-overview-instructions.pdf", "application/pdf"],
    ["Source Code & Executable", "/deliverables/source-code-executable.pdf", "application/pdf"],
    ["Database Product Document", "/deliverables/database-product-document.pdf", "application/pdf"],
    ["Open full-size ER diagram", "/images/goal-stats-er-diagram.png", "image/png"],
  ];
  const responses = await Promise.all(resources.map(([, path]) => request.get(path, { maxRedirects: 0 })));
  for (const [index, [name, path, mime]] of resources.entries()) {
    await selectProjectHeading(page, name === "Open full-size ER diagram" ? "Database Design" : "Phase 1 Deliverables");
    await expect(page.getByRole("link", { name, exact: true })).toHaveAttribute("href", path);
    const response = responses[index];
    expect(response.status(), path).toBe(200);
    expect(response.headers()["content-type"].split(";")[0], path).toBe(mime);
    expect((await response.body()).byteLength, path).toBeGreaterThan(0);
  }
  await selectProjectHeading(page, "Phase 1 Deliverables");
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("link", { name: "Presentation", exact: true }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe("goal-stats-phase1-presentation.pptx");
  expect(await download.failure()).toBeNull();
});

const projectGroups = [
 ["Overview", "Project Overview", "Production Architecture & Historical Catalog"],
 ["Usage guide", "How Goal Stats Works", "How to Use Goal Stats"],
 ["Data model & ER diagram", "Database Design", "ER Diagram & Normalization", "Database Relationships & Normalization"],
 ["Technology", "Technology Stack & Implementation"],
 ["Deliverables & credits", "Phase 1 Deliverables", "Original Development & AI Assistance"],
 ["Status & goals", "Current Progress & Next Steps", "Project Goals & Expected Outcomes"],
];
async function selectProjectHeading(page: Page, heading: string) {
 await page.getByRole("tab", {name: projectGroups.find(group => group.slice(1).includes(heading))![0]}).click();
}

testWithStaticNetwork("Project direct and repeated deliverables fragments reveal, focus and scroll the preserved section",async({page})=>{
 await page.goto('/project#phase-1-deliverables');
 const region=page.getByRole('region',{name:'Phase 1 Deliverables'});
 await expect(region).toBeFocused();await expect(page.getByRole('heading',{name:'Phase 1 Deliverables',exact:true})).toBeInViewport();
 await page.getByRole('tab',{name:'Overview',exact:true}).click();await expect(region).toBeHidden();
 await page.getByRole('link',{name:'View Phase 1 Deliverables',exact:true}).click();await expect(region).toBeFocused();
 await expect(page.getByRole('tab',{name:'Deliverables & credits'})).toHaveAttribute('aria-selected','true');
 await page.getByRole('tab',{name:'Deliverables & credits'}).press('Home');await expect(page.getByRole('tab',{name:'Overview',exact:true})).toBeFocused();
 await page.getByRole('tab',{name:'Overview',exact:true}).press('End');await expect(page.getByRole('heading',{name:'Project Goals & Expected Outcomes'})).toBeVisible();
});

for(const width of [1440,768,390,320]) testWithStaticNetwork(`informational views preserve section access and reflow at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1000});
 for(const path of ['/','/about','/blog','/project']){
  await page.goto(path);await expectShell(page,path);
  for(const tab of await page.getByRole('tab').all()){
   await tab.click();await expect(tab).toHaveAttribute('aria-selected','true');await expect(page.getByRole('tabpanel')).toHaveCount(1);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   const scroll=page.locator('[role="tabpanel"]:not([hidden]) > .workspace-scroll');
   if(await scroll.count()){
    const m=await scroll.evaluate(el=>({overflow:getComputedStyle(el).overflowY,client:el.clientHeight,scroll:el.scrollHeight}));
    expect(m.overflow).toBe(width>=1024?'auto':'visible');if(width<1024)expect(m.scroll).toBeLessThanOrEqual(m.client+1);
   }
  }
  for(const image of await page.locator('img:visible').all())await expect.poll(()=>image.evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});

testWithStaticNetwork('About biographies and Blog reading controls work with keyboard access',async({page})=>{
 await page.goto('/about');
 // Native details can toggle before hydration; start the keyboard sequence after client assets settle.
 await page.waitForLoadState('networkidle');
 for(const author of ['Esteban Naranjo','Nikita Bordbar','Wesley Webb','Mehla Abebe']){
  const summary=page.locator('summary').filter({hasText:author});await summary.focus();await summary.press('Enter');
  const reflection=page.getByRole('region',{name:`${author} in their own words`});await expect(reflection).toBeVisible();expect((await reflection.textContent())!.length).toBeGreaterThan(400);
  await summary.press('Enter');await expect(reflection).toBeHidden();
 }
 await page.getByRole('tab',{name:'Our team'}).press('ArrowRight');await expect(page.getByRole('heading',{name:'Our Mission'})).toBeVisible();
 await page.goto('/blog');
 for(const next of ['Nikita Bordbar','Wesley Webb','Mehla Abebe','Esteban Naranjo']){
  await page.getByRole('button',{name:`Next author: ${next} →`}).click();await expect(page.getByRole('tab',{name:next})).toBeFocused();
  await expect(page.getByRole('article').getByRole('heading',{name:next})).toBeVisible();
 }
 await page.getByRole('tab',{name:'Esteban Naranjo'}).press('ArrowDown');await expect(page.getByRole('tab',{name:'Nikita Bordbar'})).toBeFocused();
});

for (const width of [1440,768,390,320]) test('sticky header clears Project deliverables fragment at '+width, async ({page}) => {
 await page.setViewportSize({width,height:1000});
 await page.goto('/project#phase-1-deliverables');
 const heading=page.getByRole('heading',{name:'Phase 1 Deliverables',exact:true});
 await expect(heading).toBeInViewport();
 await expect.poll(async()=> (await heading.boundingBox())!.y-(await page.getByRole('banner').boundingBox())!.height).toBeGreaterThanOrEqual(0);
});
