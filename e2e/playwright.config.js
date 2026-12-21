import { defineConfig, devices } from "@playwright/test";

const API_PORT = Number(process.env.VQ_API_PORT ?? 4100);
const WEB_PORT = Number(process.env.VQ_WEB_PORT ?? 5199);
const API_URL = `http://127.0.0.1:${API_PORT}`;
const BASE_URL = process.env.VQ_BASE ?? `http://127.0.0.1:${WEB_PORT}`;

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./tests",
  // The demo account reseeds itself on every login, so specs that mutate it
  // must never overlap. One worker keeps every run deterministic.
  fullyParallel: false,
  workers: 1,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["list"]] : [["list"]],
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    video: isCI ? "off" : "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: process.env.VQ_BASE
    ? undefined
    : [
        {
          command: "node src/index.js",
          cwd: "../server",
          url: `${API_URL}/api/health`,
          env: {
            PORT: String(API_PORT),
            MONGODB_DB: "visionquest_e2e",
            MONGODB_URI: process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017",
            PHOTO_STORAGE: "mongodb",
            NODE_ENV: "test",
            // One fresh demo account per test, so the public ceiling is too low.
            DEMO_SESSION_LIMIT: "400",
          },
          reuseExistingServer: !isCI,
          timeout: 60_000,
          stdout: "pipe",
          stderr: "pipe",
        },
        {
          command: `npm run dev -- --port ${WEB_PORT} --strictPort`,
          cwd: "../client",
          url: BASE_URL,
          env: { VQ_API_URL: API_URL },
          reuseExistingServer: !isCI,
          timeout: 120_000,
          stdout: "pipe",
          stderr: "pipe",
        },
      ],
});
