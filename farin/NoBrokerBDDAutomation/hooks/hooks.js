// Cucumber Hooks: Launch browser before each scenario and close it after each scenario
const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const { launchBrowser, closeBrowser } = require('../utils/browserUtils');
const { HomePage } = require('../pages/HomePage');
const { HomeLoanPage } = require('../pages/HomeLoanPage');
const { ApplyNowPage } = require('../pages/ApplyNowPage');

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

After(async function () {
  // Close context first so Playwright flushes and saves the scenario video recording
  if (this.context) {
    await this.context.close().catch(() => {});
  }
  await closeBrowser(this.browser);
});
