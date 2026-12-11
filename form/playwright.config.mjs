import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: ".",
  testMatch: "*.spec.mjs",
  timeout: 20000,
  expect: { timeout: 3000 },
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  outputDir: "../../work/browser-results",
  use: { viewport: { width: 320, height: 740 }, trace: "retain-on-failure", launchOptions: { timeout: 10000 } },
  projects: [
    { name: "chrome", use: { browserName: "chromium", channel: "chrome" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
});
