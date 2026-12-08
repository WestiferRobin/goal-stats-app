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

testWithStaticNetwork("Project preserves Phase 2 instructions, diagram, credits and local archives", async ({ page }) => {
 await page.goto("/project");await expectShell(page,"/project");
 for(const [tab,heading] of [["Overview","Product Overview"],["Usage guide","How to Use GoalStats"],["Data model & ER diagram","Database Design"],["Technology","System Architecture"],["Deliverables & credits","Phase 2 Deliverables"],["Status & goals","Phase 2 Improvements"]]){
  await page.getByRole("tab",{name:tab,exact:true}).click();await expect(page.getByRole("heading",{name:heading,exact:true})).toBeVisible();
 }
 await page.getByRole("tab",{name:"Usage guide"}).click();await expect(page.getByRole("tabpanel").getByRole("listitem")).toHaveCount(14);
 await page.getByRole("link",{name:"View Phase 2 Deliverables",exact:true}).click();await expect(page).toHaveURL(/#phase-2-deliverables$/);
 const region=page.getByRole("region",{name:"Phase 2 Deliverables"});await expect(region.getByRole("link")).toHaveCount(6);
 await expect(page.getByRole("region",{name:"Phase 1 Deliverables"}).getByRole("link")).toHaveCount(6);
 await expect(page.locator('a[href*="drive.google.com"],a[href*="docs.google.com"]')).toHaveCount(0);
});

testWithStaticNetwork("All twelve archived PDFs and both diagrams return usable resources",async({request})=>{
 for(const phase of ["", "phase-2/"]) for(const name of [phase ? "final-presentation" : "goal-stats-phase1-presentation","about","blog","product-overview-instructions","source-code-executable","database-product-document"]){
  const response=await request.get(`/deliverables/${phase}${name}.pdf`);expect(response.status()).toBe(200);expect(response.headers()["content-type"]).toContain("application/pdf");expect((await response.body()).subarray(0,5).toString()).toBe("%PDF-");
 }
 for(const name of ["entity-relationship","system-architecture"]){const response=await request.get(`/images/phase-2/${name}.png`);expect(response.status()).toBe(200);expect(response.headers()["content-type"]).toContain("image/png");}
});

testWithStaticNetwork("Project direct and repeated deliverables fragments reveal, focus and scroll the preserved section",async({page})=>{
 await page.goto('/project#phase-2-deliverables');
 const region=page.getByRole('region',{name:'Phase 2 Deliverables'});
 await expect(region).toBeFocused();await expect(page.getByRole('heading',{name:'Phase 2 Deliverables',exact:true})).toBeInViewport();
 await page.getByRole('tab',{name:'Overview',exact:true}).click();await expect(region).toBeHidden();
 await page.getByRole('link',{name:'View Phase 2 Deliverables',exact:true}).click();await expect(region).toBeFocused();
 await expect(page.getByRole('tab',{name:'Deliverables & credits'})).toHaveAttribute('aria-selected','true');
 await page.getByRole('tab',{name:'Deliverables & credits'}).press('Home');await expect(page.getByRole('tab',{name:'Overview',exact:true})).toBeFocused();
 await page.getByRole('tab',{name:'Overview',exact:true}).press('End');await expect(page.getByRole('heading',{name:'Phase 2 Improvements'})).toBeVisible();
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
 await page.goto('/project#phase-2-deliverables');
 const heading=page.getByRole('heading',{name:'Phase 2 Deliverables',exact:true});
 await expect(heading).toBeInViewport();
 await expect.poll(async()=> (await heading.boundingBox())!.y-(await page.getByRole('banner').boundingBox())!.height).toBeGreaterThanOrEqual(0);
});
