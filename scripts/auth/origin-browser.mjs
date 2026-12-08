// Real UI + gateway/backend integration; no mocked routes or authentication.
import { chromium, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
const origins = JSON.parse(process.env.AUTH_ORIGINS ?? '[]');
if (!origins.length || !process.env.AUTH_TEST_ARTIFACTS) throw new Error('Explicit test origins and artifact directory required');
for (const value of origins) {
  const url = new URL(value);
  const local = url.protocol === 'http:' && ['localhost','127.0.0.1'].includes(url.hostname);
  const ownedTLS = url.protocol === 'https:' && url.hostname === 'app.goalstats.example' &&
    process.env.AUTH_TEST_TLS === '1' && process.env.AUTH_HOST_RULES === 'MAP app.goalstats.example 127.0.0.1, MAP api.goalstats.example 127.0.0.1';
  if (url.origin !== value || !url.port || (!local && !ownedTLS)) throw new Error('Only explicit local/owned TLS test origins are permitted');
}
const artifacts = process.env.AUTH_TEST_ARTIFACTS;
mkdirSync(artifacts, {recursive:true});
const browser = await chromium.launch({channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
  args: process.env.AUTH_HOST_RULES ? [`--host-resolver-rules=${process.env.AUTH_HOST_RULES}`, '--no-proxy-server'] : []});
const results = [];
try {
 for (const [i, origin] of origins.entries()) {
  const context = await browser.newContext({ignoreHTTPSErrors: process.env.AUTH_TEST_TLS === '1'});
  const page = await context.newPage(); const statuses=[];
  page.on('response', r=>{if(r.url().includes('/api/auth/')) statuses.push({path:new URL(r.url()).pathname,status:r.status()});});
  const email = `origin-${Date.now()}-${i}@example.test`, password = 'Real browser origin regression password!';
  await page.goto(origin+'/register');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password',{exact:true}).fill(password);
  await page.getByLabel('Confirm password',{exact:true}).fill(password);
  const registered=page.waitForResponse(r=>r.url()===origin+'/api/auth/register');
  await page.getByRole('button',{name:/Create account/}).click();
  expect((await registered).status()).toBe(201);
  await expect(page).toHaveURL(/\/login/);
  await page.screenshot({path:`${artifacts}/registered-${i}.png`,fullPage:true});
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password',{exact:true}).fill(password);
  await page.getByRole('button',{name:'Log in →'}).click();
  await expect(page.getByRole('button',{name:'Log out'})).toBeVisible();
  await page.reload();
  await expect(page.getByText(email,{exact:true})).toBeVisible();
  const session=(await context.cookies()).find(c=>c.name==='goalstats_session');
  expect(session?.path).toBe('/api'); expect(session?.httpOnly).toBe(true);expect(session?.sameSite).toBe('Lax');
  if(origin.startsWith('https:')) expect(session?.secure).toBe(true);
  await page.screenshot({path:`${artifacts}/authenticated-refresh-${i}.png`,fullPage:true});
  // These browser fetches reach the real gateway. No credentials or response mocks.
  const rejected=await page.evaluate(async()=>{
    const results=[];
    for(const headers of [{}, {'X-GoalStats-CSRF':'1','X-Forwarded-Host':'evil.example'},
      {'X-GoalStats-CSRF':'1','X-Forwarded-Proto':location.protocol==='https:'?'http':'https'},
      {'X-GoalStats-CSRF':'1','Forwarded':'host=evil.example'}]) {
      const response=await fetch('/api/auth/logout',{method:'POST',headers});results.push(response.status);
    }
    return results;
  });
  expect(rejected).toEqual([403,403,403,403]);
  await page.reload();await expect(page.getByRole('button',{name:'Log out'})).toBeVisible();
  await page.getByRole('button',{name:'Log out'}).click();
  await expect(page.getByRole('link',{name:'Log in',exact:true})).toBeVisible();
  expect(await page.evaluate(async()=>(await fetch('/api/auth/me')).status)).toBe(401);
  await page.screenshot({path:`${artifacts}/logged-out-${i}.png`,fullPage:true});
  // Separate origin, real browser CORS/preflight: must never authorize logout.
  const target=origins[(i+1)%origins.length]===origin ? origin.replace('app.goalstats.example','api.goalstats.example')+'/api/v1/auth/logout' : origins[(i+1)%origins.length]+'/api/auth/logout';
  const cors=await page.evaluate(async(target)=>{try {await fetch(target,{method:'POST',credentials:'include',headers:{'X-GoalStats-CSRF':'1'}});return 'allowed';}catch{return 'blocked';}}, target);
  expect(cors).toBe('blocked');
  results.push({origin,registration:201,login:200,refresh:'authenticated',logout:200,guest:401,security:rejected,crossOrigin:cors,secureCookie:session?.secure,statuses});
  await context.close();
 }
} finally {await browser.close();writeFileSync(`${artifacts}/origin-results.json`,JSON.stringify(results,null,2));}
console.log(`Passed ${results.length} real browser account workflows and ${results.length*5} security checks.`);
