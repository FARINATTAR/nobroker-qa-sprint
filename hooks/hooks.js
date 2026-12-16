// Cucumber Hooks: Launch browser before each scenario and close it after each scenario
const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const fs = require('fs');
const path = require('path');
const { launchBrowser, closeBrowser } = require('../utils/browserUtils');
const { HomePage } = require('../pages/farin/HomePage');
const { HomeLoanPage } = require('../pages/farin/HomeLoanPage');
const { ApplyNowPage } = require('../pages/farin/ApplyNowPage');

// Set default step timeout to 60 seconds for real website loading
setDefaultTimeout(60 * 1000);

Before(async function () {
  // Launch browser selected via BROWSER env variable (default: chromium)
  const { browser, context, page } = await launchBrowser();
  this.browser = browser;
  this.context = context;
  this.page = page;

  // Initialize Page Objects on the Cucumber World (this)
  this.homePage = new HomePage(this.page);
  this.homeLoanPage = new HomeLoanPage(this.page);
  this.applyNowPage = new ApplyNowPage(this.page);
});

After(async function (scenario) {
  // Capture screenshot only when a scenario FAILS and attach it to the report
  if (this.page && scenario.result?.status === 'FAILED') {
    const screenshotDir = path.join(__dirname, '..', 'reports', 'screenshots');
    fs.mkdirSync(screenshotDir, { recursive: true });
    const safeName = scenario.pickle.name.replace(/[^a-z0-9]+/gi, '_').toLowerCase();
    const filePath = path.join(screenshotDir, `${safeName}_FAILED.png`);
    const buffer = await this.page.screenshot({ path: filePath, fullPage: true }).catch(() => null);
    if (buffer) {
      await this.attach(buffer, 'image/png');
    }
  }

  // Close context first so Playwright flushes and saves the scenario video recording
  if (this.context) {
    await this.context.close().catch(() => {});
  }
  await closeBrowser(this.browser);
});
