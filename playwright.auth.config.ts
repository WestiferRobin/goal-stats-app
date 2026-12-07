import { defineConfig, devices } from "@playwright/test";
if (!/^[a-f0-9]{32}$/.test(process.env.AUTH_TEST_SESSION ?? "") || !/^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.APP_TEST_BASE_URL ?? "")) {
  throw new Error("Use the owned scripts/test-auth.py runner for focused auth integration.");
}
export default defineConfig({
  testDir: "./tests/auth", retries: 0, workers: 1, forbidOnly: true,
  outputDir: `${process.env.AUTH_TEST_ARTIFACTS}/results`,
  reporter: [["list"], ["json", {outputFile: `${process.env.AUTH_TEST_ARTIFACTS}/results.json`}]],
  use: {baseURL: process.env.APP_TEST_BASE_URL, trace: "retain-on-failure", screenshot: "only-on-failure"},
  projects: [{name: "chromium", use: {...devices["Desktop Chrome"], ...(process.env.PLAYWRIGHT_CHANNEL ? {channel: process.env.PLAYWRIGHT_CHANNEL} : {})}}],
});
