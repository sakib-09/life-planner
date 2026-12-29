import { defineConfig, devices } from "@playwright/test";

// End-to-end tests drive a real browser against a production build that uses
// the LOCAL database (Docker). Run: npm run db:start, then npm run test:e2e.
const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    {
      name: "phone",
      // iPhone-sized screen (390px wide) in Chromium.
      use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 }, hasTouch: true, storageState: "e2e/.auth/demo.json" },
      dependencies: ["setup"],
    },
  ],
  webServer: {
    command: `node scripts/with-local-db.mjs next build && node scripts/with-local-db.mjs next start -p ${PORT}`,
    url: `http://localhost:${PORT}/login`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
