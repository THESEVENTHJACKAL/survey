import { defineConfig, devices } from "@playwright/test";

// Opt in to an already-installed browser (e.g. PLAYWRIGHT_BROWSER_CHANNEL=chrome)
// when Playwright's bundled Chromium cannot be downloaded.
const channel = process.env.PLAYWRIGHT_BROWSER_CHANNEL as "chrome" | "msedge" | undefined;
const webServerCommand = process.env.PLAYWRIGHT_WEBSERVER_COMMAND ?? "npm run dev";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    ...(channel ? { channel } : {}),
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: webServerCommand,
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
