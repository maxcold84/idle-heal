import { defineConfig, devices } from "playwright/test"

export default defineConfig({
  testDir: ".",
  testMatch: "e2e/*.spec.ts",
  outputDir: "../../.omo/evidence/playwright-task-1",
  reporter: "line",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4173",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4173",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
})
