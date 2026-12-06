import { defineConfig, devices } from '@playwright/test';

const browser = process.env.BROWSER ?? 'chromium';
const baseURL = process.env.BASE_URL ?? 'https://www.saucedemo.com';
const headless = process.env.HEADLESS !== 'false';

/**
 * Maps the configured BROWSER env var to a Playwright project configuration.
 */
function getBrowserProject(browserName: string) {
  switch (browserName) {
    case 'chromium':
      return { name: 'chromium', use: { ...devices['Desktop Chrome'] } };
    case 'firefox':
      return { name: 'firefox', use: { ...devices['Desktop Firefox'] } };
    case 'webkit':
      return { name: 'webkit', use: { ...devices['Desktop Safari'] } };
    default:
      throw new Error(
        `Unsupported BROWSER "${browserName}". Choose chromium, firefox, or webkit.`,
      );
  }
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [['html', { open: 'never', outputFolder: './playwright-report' }]],
  outputDir: './test-results',
  use: {
    baseURL,
    headless,
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },
  projects: [getBrowserProject(browser)],
});
