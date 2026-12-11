const { defineConfig, devices } = require('@playwright/test');
const config = require('./config/config');

module.exports = defineConfig({
  testDir: './tests/TestScripts',
  testMatch: '**/*.spec.js',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : 2,
  timeout: config.timeouts.test,
  expect: {
    timeout: config.timeouts.defaultAction,
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/playwright-report', open: 'never' }],
  ],
  use: {
    baseURL: config.baseUrl,
    headless: config.browser.headless,
    viewport: config.browser.viewport,
    actionTimeout: config.timeouts.defaultAction,
    navigationTimeout: config.timeouts.navigation,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: config.browser.viewport,
      },
    },
  ],
});
