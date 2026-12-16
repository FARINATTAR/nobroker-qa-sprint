const { defineConfig, devices } = require('@playwright/test');
const config = require('./config/config');

const isSerial = process.env.EXECUTION_MODE === 'serial';

module.exports = defineConfig({
  testDir: './tests/TestScripts',
  testMatch: '**/*.spec.js',
  fullyParallel: !isSerial,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 1,
  workers: isSerial ? 1 : process.env.WORKERS ? Number(process.env.WORKERS) : 2,
  timeout: config.timeouts.test,
  expect: {
    timeout: config.timeouts.defaultAction,
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/playwright-report', open: 'never' }],
    ['./utils/artifactReporter.js'],
  ],
  use: {
    baseURL: config.baseUrl,
    headless: config.browser.headless,
    viewport: config.browser.viewport,
    actionTimeout: config.timeouts.defaultAction,
    navigationTimeout: config.timeouts.navigation,
    screenshot: 'on',
    video: 'on',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: config.browser.viewport,
      },
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        viewport: config.browser.viewport,
      },
    },
    {
      name: 'edge',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'msedge',
        viewport: config.browser.viewport,
      },
    },
  ],
});
