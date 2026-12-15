import { defineConfig } from '@playwright/test';

const DEFAULT_LOCAL_WORKERS = 2;
const parsedWorkers = Number(process.env.E2E_WORKERS);
const localWorkers =
  Number.isFinite(parsedWorkers) && parsedWorkers > 0 ? parsedWorkers : DEFAULT_LOCAL_WORKERS;

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  expect: {
    timeout: 5000,
  },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : localWorkers,
  reporter: process.env.E2E_REPORTER ?? (process.env.CI ? 'github' : 'dot'),
  use: {
    baseURL: 'http://localhost:5173',
    viewport: { width: 360, height: 800 },
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        viewport: { width: 360, height: 800 },
      },
    },
  ],
  webServer: {
    command: 'pnpm run dev',
    port: 5173,
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
