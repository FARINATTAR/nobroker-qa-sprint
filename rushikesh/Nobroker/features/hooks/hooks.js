const { Before, After } = require('@cucumber/cucumber');
const fs = require('fs');
const path = require('path');
const { expect } = require('@playwright/test');
const { closeBrowser, launchBrowser } = require('../../utils/browserUtils');
const { SearchAction } = require('../../tests/PageAction/SearchAction.spec');
const { PaintingCleaningAction } = require('../../tests/PageAction/PaintingCleaningAction.spec');
const { ReferAndEarnAction } = require('../../tests/PageAction/ReferAndEarnAction.spec');
const { PackersMoversAction } = require('../../tests/PageAction/PackersMoversAction.spec');
const { BlogAction } = require('../../tests/PageAction/BlogAction.spec');

Before(async function (scenario) {
  const useGeolocation = scenario.pickle.tags.some((tag) => tag.name === '@geolocation');
  const browserSession = await launchBrowser({ useGeolocation });
  this.browser = browserSession.browser;
  this.context = browserSession.context;
  this.page = browserSession.page;
  this.browserName = browserSession.browserName;
  this.searchAction = new SearchAction(this.page, expect);
  this.paintingCleaningAction = new PaintingCleaningAction(this.page, expect);
  this.referAndEarnAction = new ReferAndEarnAction(this.page, expect);
  this.packersMoversAction = new PackersMoversAction(this.page, expect);
  this.blogAction = new BlogAction(this.page, expect);
});

After(async function (scenario) {
  try {
    if (this.page) {
      const screenshotDirectory = path.resolve(
        __dirname,
        '..',
        '..',
        'reports',
        'screenshots',
        this.browserName || 'chromium'
      );
      fs.mkdirSync(screenshotDirectory, { recursive: true });
      const safeName = scenario.pickle.name
        .replace(/[^a-z0-9]+/gi, '_')
        .toLowerCase();
      const status = scenario.result?.status || 'UNKNOWN';
      const screenshot = await this.page.screenshot({ fullPage: true });
      fs.writeFileSync(
        path.join(screenshotDirectory, `${safeName}_${status}.png`),
        screenshot
      );
      await this.attach(screenshot, 'image/png');
    }
  } finally {
    if (this.context) {
      await this.context.close();
    }
    await closeBrowser(this.browser);
  }
});
