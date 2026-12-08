import { expect, test, type Page, type APIRequestContext } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseScenarioInput, strengthFields } from '../../src/lib/football';
import fixtures from '../../src/lib/fixtures/backend-v2-predictions.json';
import { pilotDatasetId } from '../../src/features/analytics/domain/backtesting';

// Captures use only the existing runner's owned, disposable backend and database.
test.describe.serial('populated visual review', () => {
  test.setTimeout(150_000);
  const directory = '/artifacts/wireframes';
  let owned: { session: string; database: string; teams: Record<string, number> };
  let scenarioId: number, predictionId: number;
  const captures: unknown[] = [];
  const responses: { method: string; path: string; body: string | null; status: number; json: unknown }[] = [];
  test.beforeAll(async ({ request }) => {
    owned = JSON.parse(readFileSync('/tmp/goalstats-normalized.json', 'utf8'));
    expect(owned.session).toBe(process.env.NORMALIZED_SESSION);
    expect(owned.database).toBe(`goalstats_test_${owned.session}`);
    mkdirSync(directory, { recursive: true });
    const input = parseScenarioInput({ ...fixtures[0].request, title: 'Visual review · hypothetical China vs Norway', team1_id: owned.teams.China, team2_id: owned.teams.Norway, match_minute: 60, team1_shots: 10, team1_shots_on_target: 4, team2_shots: 7, team2_shots_on_target: 3, team1_possession: 55, team2_possession: 45 });
    const created = await request.post('/api/football/scenarios', { data: input });
    expect(created.status()).toBe(201); scenarioId = (await created.json()).scenario_id;
    for (const minute of [60, 65, 70]) {
      const updated = await request.patch(`/api/football/scenarios/${scenarioId}`, { data: { match_minute: minute } });
      expect(updated.ok()).toBeTruthy();
      const generated = await request.post(`/api/football/scenarios/${scenarioId}/predictions`);
      expect(generated.status()).toBe(201); predictionId = (await generated.json()).prediction_id;
    }
  });
  test.afterAll(() => {
    writeFileSync(`${directory}/manifest.json`, JSON.stringify(captures, null, 2));
    writeFileSync(`${directory}/responses.json`, JSON.stringify(responses, null, 2));
  });
  async function populateAnalytics(page: Page, request: APIRequestContext) {
    await page.getByRole('tab',{name:'Tournament simulation',exact:true}).click();
    for (const name of ['United States', 'Germany', 'Spain', 'Norway']) {
      await page.getByRole('button', { name: `Select ${name}`, exact: true }).click();
      for (const field of strengthFields) {
        const label = field === 'star_power' ? 'Star Power' : field[0].toUpperCase() + field.slice(1);
        await page.getByLabel(`${name} ${label}`, { exact: true }).fill('65');
      }
    }
    await page.getByLabel('Random seed (optional)').fill('42');
    const simulation = page.waitForResponse(r => r.url().endsWith('/competitions/simulate'));
    await page.getByRole('button', { name: 'Run simulation', exact: true }).click();
    expect((await simulation).ok()).toBeTruthy();
    await expect(page.getByRole('table', { name: /Advancement probabilities/ })).toBeVisible();
    await page.getByRole('tab',{name:'Backtesting',exact:true}).click();
    await page.getByRole('combobox', { name: 'Evaluation dataset', exact: true }).selectOption(pilotDatasetId);
    await page.getByRole('combobox', { name: 'Evaluation mode', exact: true }).selectOption('retrospective_assumptions');
    await page.getByLabel('Assumption package name').fill('visual-review-explicit-hypothetical');
    const pending = page.waitForResponse(r => r.url().endsWith('/evaluations/backtests'));
    await page.getByRole('button', { name: 'Load cohort for assumptions' }).click();
    const data = await (await pending).json();
    const teams: { team_id: number; name: string }[] = await (await request.get('/api/football/catalog/teams')).json();
    for (const c of data.cases) {
      for (const id of [c.home_team_id, c.away_team_id]) {
        const name = teams.find(t => t.team_id === id)!.name;
        for (const field of ['Star Power', 'Clutch']) {
          await page.getByLabel(`Match ${c.match_id} ${name} ${field}`, { exact: true }).fill('50');
        }
      }
    }
    const evaluated = page.waitForResponse(r => r.url().endsWith('/evaluations/backtests'));
    await page.getByRole('button', { name: 'Run evaluation', exact: true }).click();
    expect((await evaluated).ok()).toBeTruthy();
    await expect(page.getByRole('table', { name: /Confusion matrix/ })).toBeVisible();
  }
  for (const [device, width, height] of [['desktop', 1440, 1000], ['tablet', 768, 1024], ['mobile', 390, 844], ['small-mobile', 320, 740]] as const) {
    test(`eight populated pages at ${device}`, async ({ page, request }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
      const errors: string[] = [];
      const pendingResponses: Promise<void>[] = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => {
        if (response.url().includes('/api/football/')) pendingResponses.push((async () => {
          try { responses.push({ method: response.request().method(), path: new URL(response.url()).pathname + new URL(response.url()).search, body: response.request().postData(), status: response.status(), json: await response.json() }); } catch { /* cancelled read has no response body */ }
        })());
      });
      for (const path of ['/', `/matches?scenario_id=${scenarioId}`, '/teams', `/predictions?prediction_id=${predictionId}`, `/analytics?prediction_id=${predictionId}`, '/about', '/blog', '/project']) {
        await page.goto(path);
        // SSR markup can precede hydration; do not mutate image loading attributes until the client is ready.
        await expect(page.getByRole('button', { name: 'Log out', exact: true })).toBeVisible();
        const slug = new URL(page.url()).pathname.slice(1) || 'home';
        if (slug === 'matches') {
          await expect(page.getByRole('spinbutton', { name: 'Minute', exact: true })).toHaveValue('70');
          await page.getByRole('tab',{name:'Historical results'}).click();
          await page.getByLabel('Competition edition').selectOption({ label: "FIFA Women's World Cup · 2023" });
          await page.getByLabel('Historical team').selectOption({ label: 'Spain' });
          await expect(page.getByRole('region', { name: 'Historical matches' }).locator('li')).toHaveCount(7);
          await page.getByRole('tab',{name:'Build scenario'}).click();
        }
        if (slug === 'teams') {
          await expect(page.getByLabel('Team 1', { exact: true }).locator('option')).toHaveCount(44);
          await page.getByLabel('Team 1', { exact: true }).selectOption({ label: 'United States' });
          await page.getByLabel('Team 2', { exact: true }).selectOption({ label: 'Germany' });
          await expect(page.getByRole('region', { name: 'United States historical summary' }).getByText('142', { exact: true })).toBeVisible();
          await page.getByRole('tab',{name:'Head-to-head & history'}).click();await expect(page.getByRole('button', { name: 'Next history page' })).toBeEnabled();await page.getByRole('tab',{name:'Comparison',exact:true}).click();
        }
        if (slug === 'predictions') await expect(page.getByRole('heading', { level: 1 })).toContainText('China');
        if (slug === 'analytics') {await populateAnalytics(page, request);await page.getByRole('tab',{name:'Match analysis',exact:true}).click();await expect(page.getByRole('heading',{name:'China vs Norway',exact:true})).toBeVisible();}
        await page.waitForLoadState('networkidle');
        await page.evaluate(async () => {
          await document.fonts.ready;
          document.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
          await Promise.all([...document.images].map(image => image.decode().catch(() => {})));
        });
        await expect(page.getByRole('button', { name: 'Open issues overlay', exact: true })).toHaveCount(0);
        const metrics = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, failedImages: [...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src) }));
        expect(metrics.scrollWidth).toBeLessThanOrEqual(width);
        expect(metrics.failedImages).toEqual([]); expect(errors).toEqual([]);
        await expect(page.getByRole('main')).toHaveCount(1);
        // Diagnostic checks above run with the dev overlay enabled; hide chrome only for the artifact.
        await page.addStyleTag({ content: 'nextjs-portal { display:none !important }' });
        await page.evaluate(() => window.scrollTo(0, 0));
        const file = `${slug}-${device}.png`;
        await page.screenshot({ path: `${directory}/${file}`, fullPage: true, animations: 'disabled' });
        captures.push({ path, slug, device, file, ...metrics, errors: [...errors], data: 'Real owned backend; hypothetical saved scenario and explicit tournament/pilot assumptions; historical catalog and team summaries' });
        const sections: Record<string, string[]> = {
          matches: ['Historical results', 'Build scenario'],
          teams: ['Profiles & provenance', 'Head-to-head & history', 'Comparison'],
          predictions: ['Inputs & reasoning', 'Saved scenarios & history', 'Overview'],
          analytics: ['Tournament simulation', 'Backtesting', 'Match analysis'],
        };
        const visibleSections = sections[slug] ?? await page.getByRole('tab').evaluateAll(tabs => tabs.map(tab => tab.getAttribute('aria-label')!));
        for (const section of visibleSections) {
          const before = responses.length;
          const tab = page.getByRole('tab', { name: section, exact: true });
          await tab.focus(); await page.keyboard.press('Enter');
          await expect(tab).toHaveAttribute('aria-selected', 'true');
          await expect(tab).toBeFocused();
          expect(await tab.evaluate(el => { const style = getComputedStyle(el); return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0; })).toBe(true);
          await page.waitForLoadState('networkidle');
          expect(responses.length, 'Changing a section does not issue API requests').toBe(before);
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
          expect(await page.locator('.section-panel[hidden]').evaluateAll(panels => panels.every(panel => panel.getClientRects().length === 0))).toBe(true);
          for (const label of await page.locator('.goalstats-pagination > span:visible').all()) {
            expect(await label.evaluate(element => { const range = document.createRange(); range.selectNodeContents(element); return new Set([...range.getClientRects()].map(rect => rect.top)).size; })).toBe(1);
          }
          const sectionFile = `${slug}-${section.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${device}.png`;
          await page.screenshot({ path: `${directory}/${sectionFile}`, fullPage: true, animations: 'disabled' });
          captures.push({ slug, device, section, file: sectionFile, data: 'Real owned disposable backend', noRequestsOnSwitch: true });
        }
        for (const control of await page.locator('input:visible, select:visible, textarea:visible').all()) await expect(control).toHaveAccessibleName(/.+/);
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
        await page.evaluate(() => document.documentElement.style.fontSize = '200%');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        await page.evaluate(() => document.documentElement.style.fontSize = '');
        if (slug === 'analytics') {
          const chart = page.getByRole('region', { name: 'Prediction revision chart' });
          await chart.focus(); await expect(chart).toBeFocused();
          if (await chart.evaluate(el => el.scrollWidth > el.clientWidth)) {
            await page.keyboard.press('ArrowRight'); await expect.poll(() => chart.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
          }
          for (const section of ['Possession history', 'Expected goals remaining', 'Saved match states', 'Match statistics', 'Strength assumptions']) {
            await page.getByRole('tab', { name: section, exact: true }).click();
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
          expect(await page.locator('.section-panel[hidden]').evaluateAll(panels => panels.every(panel => panel.getClientRects().length === 0))).toBe(true);
          for (const label of await page.locator('.goalstats-pagination > span:visible').all()) {
            expect(await label.evaluate(element => { const range = document.createRange(); range.selectNodeContents(element); return new Set([...range.getClientRects()].map(rect => rect.top)).size; })).toBe(1);
          }
            const sectionFile = `analytics-${section.toLowerCase().replaceAll(' ', '-')}-${device}.png`;
            await page.screenshot({ path: `${directory}/${sectionFile}`, fullPage: true });
            captures.push({ slug, device, section, file: sectionFile });
          }
        }
      }
      await Promise.all(pendingResponses);
    });
  }
});
