import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const configURL = new URL('../../playwright.config.ts', import.meta.url).href;
const session = 'a'.repeat(32); // Configuration fixture only; never authorizes an integration run.
function loadConfig(overrides = {}) {
  const env = { ...process.env };
  for (const name of ['APP_E2E_MODE', 'NORMALIZED_SESSION', 'APP_TEST_BASE_URL', 'PLAYWRIGHT_CHANNEL']) delete env[name];
  Object.assign(env, overrides);
  // Fresh process prevents module-cache/env leakage; imports config only, never browser tests.
  return spawnSync(process.execPath, ['--input-type=module', '-e',
    `const {default: config} = await import(${JSON.stringify(configURL)}); console.log(JSON.stringify(config));`],
  { cwd: root, env, encoding: 'utf8', timeout: 10_000 });
}
function accepted(env) {
  const result = loadConfig(env);
  assert.equal(result.error, undefined);
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}
function rejected(env, message) {
  const result = loadConfig(env);
  assert.equal(result.error, undefined);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, message);
  assert.equal(result.stdout, '');
}

test('default selects Home, static Demo and Content with unchanged execution guards', () => {
  const config = accepted();
  assert.deepEqual(config.testMatch, ['home.spec.ts', 'demo.spec.ts', 'content.spec.ts']);
  assert.equal(config.retries, 0);
  assert.equal(config.workers, 1);
  assert.equal(config.forbidOnly, true);
});
test('demo selects only the historical static reference', () => {
  assert.equal(accepted({ APP_E2E_MODE: 'demo' }).testMatch, 'demo.spec.ts');
});
test('normalized retains all existing specs, local URL and execution guards', () => {
  const config = accepted({ APP_E2E_MODE: 'normalized', NORMALIZED_SESSION: session, APP_TEST_BASE_URL: 'http://127.0.0.1:3000' });
  assert.deepEqual(config.testMatch, ['normalized.spec.ts', 'tournament.normalized.spec.ts', 'backtesting.normalized.spec.ts', 'wireframes.normalized.spec.ts']);
  assert.equal(config.use.baseURL, 'http://127.0.0.1:3000');
  assert.equal(config.outputDir, '/artifacts/test-results');
  assert.equal(config.retries, 0);
  assert.equal(config.workers, 1);
  assert.equal(config.forbidOnly, true);
  // Actual execution still requires the matching owned receipt/database checks in each spec.
});
for (const mode of ['football-live', 'live-home', 'live', 'unsupported', '']) {
  test(`rejects retired/unsupported mode ${JSON.stringify(mode)} before test loading`, () => {
    rejected({ APP_E2E_MODE: mode, APP_TEST_BASE_URL: 'https://external.invalid' }, /Unsupported or retired APP_E2E_MODE:[\s\S]*python3 scripts\/test-normalized\.py/);
  });
}
for (const value of [undefined, '', 'a'.repeat(31), 'g'.repeat(32), 'A'.repeat(32)]) {
  test(`normalized rejects invalid session ${JSON.stringify(value)}`, () => {
    rejected({ APP_E2E_MODE: 'normalized', APP_TEST_BASE_URL: 'http://127.0.0.1:3000', ...(value === undefined ? {} : { NORMALIZED_SESSION: value }) }, /require the owned scripts\/test-normalized\.py runner/);
  });
}
for (const value of [undefined, 'http://localhost:3000', 'http://127.0.0.1:3001', 'http://127.0.0.1:3000/', 'https://external.invalid']) {
  test(`normalized rejects unauthorized URL ${JSON.stringify(value)}`, () => {
    rejected({ APP_E2E_MODE: 'normalized', NORMALIZED_SESSION: session, ...(value === undefined ? {} : { APP_TEST_BASE_URL: value }) }, /require the owned scripts\/test-normalized\.py runner/);
  });
}
