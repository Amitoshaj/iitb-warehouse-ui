import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.UI_BASE_URL || process.env.BASE_URL || 'http://127.0.0.1:3000';
const jsonOutputFile = process.env.PLAYWRIGHT_JSON_OUTPUT_FILE;

const reporters: any[] = [['list']];
if (jsonOutputFile) {
  reporters.push(['json', { outputFile: jsonOutputFile }]);
} else {
  reporters.push(['json', { outputFile: 'test-results/results.json' }]);
}

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30000,
  expect: {
    timeout: 5000,
  },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: reporters,
  use: {
    baseURL,
    trace: 'on-first-retry',
    headless: true,
    viewport: { width: 1280, height: 720 },
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
