import { defineConfig, devices } from "@playwright/test";
import { defineBddConfig } from "playwright-bdd";

// Gherkin specs under e2e/features run the PRODUCTION build (vite preview) in server
// mode against the hermetic fake Jellyfin (e2e/fixtures/fake-jellyfin) through the real
// backend (server/). No real server, no real content, every run identical.
const testDir = defineBddConfig({
  features: "e2e/features/**/*.feature",
  steps: "e2e/steps/**/*.ts",
  missingSteps: process.env.CI ? "fail-on-gen" : "skip-scenario",
});

// Ports are overridable so the suite can run on a machine where a default is taken.
const FAKE_PORT = process.env.E2E_FAKE_PORT ?? "8196";
const BACKEND_PORT = process.env.E2E_BACKEND_PORT ?? "3100";
const APP_PORT = process.env.E2E_APP_PORT ?? "5174";
export const FAKE_JELLYFIN = `http://127.0.0.1:${FAKE_PORT}`;
export const BACKEND = `http://127.0.0.1:${BACKEND_PORT}`;
export const APP = `http://127.0.0.1:${APP_PORT}`;

export default defineConfig({
  testDir,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0, // there is no such thing as a flaky test
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"]],
  outputDir: "test-results",
  use: {
    baseURL: APP,
    video: process.env.E2E_VIDEO ? "on" : "retain-on-failure",
    screenshot: process.env.E2E_VIDEO ? "on" : "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 900 },
      },
      grepInvert: /@phone|@pacific/,
    },
    {
      // A fixed zone west of Greenwich, for date handling that only breaks there.
      name: "pacific",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 900 },
        timezoneId: "America/Los_Angeles",
      },
      grep: /@pacific/,
    },
    {
      name: "phone",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
        hasTouch: true,
      },
      grep: /@phone/,
    },
  ],
  webServer: [
    {
      command: `node e2e/fixtures/fake-jellyfin/server.mjs --port ${FAKE_PORT}`,
      // A path only the fake serves: a real Jellyfin left on this port is never reused.
      url: `${FAKE_JELLYFIN}/fake-jellyfin/ready`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: "node dist/src/index.js",
      cwd: "server",
      url: `${BACKEND}/api/health`,
      env: {
        JELLYFIN_SERVER_URL: FAKE_JELLYFIN,
        JELLYFIN_API_KEY: "fake-admin-key",
        PORT: BACKEND_PORT,
        // One test user makes every request in the suite, far more than a person would in
        // a minute, and no scenario is about the limit itself.
        RATE_LIMIT_PER_MINUTE: "100000",
      },
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: `npx vite preview --host 127.0.0.1 --port ${APP_PORT} --strictPort`,
      url: APP,
      env: { WRAPPED_SERVER_URL: BACKEND },
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
  ],
});
