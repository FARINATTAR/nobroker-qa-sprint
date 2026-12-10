const { Before, After } = require('@cucumber/cucumber');
const { chromium, expect, devices } = require('@playwright/test');
const { SearchAction } = require('../../tests/PageAction/SearchAction.spec');
const { PaintingCleaningAction } = require('../../tests/PageAction/PaintingCleaningAction.spec');
const { ReferAndEarnAction } = require('../../tests/PageAction/ReferAndEarnAction.spec');
const { PackersMoversAction } = require('../../tests/PageAction/PackersMoversAction.spec');
const { BlogAction } = require('../../tests/PageAction/BlogAction.spec');

Before(async function (scenario) {
  const headless = process.env.HEADED !== 'true';
  const useGeolocation = scenario.pickle.tags.some((tag) => tag.name === '@geolocation');

  this.browser = await chromium.launch({ headless });
  this.context = await this.browser.newContext({
    ...devices['Desktop Chrome'],
    viewport: { width: 1366, height: 900 },
    ...(useGeolocation
      ? {
          permissions: ['geolocation'],
          geolocation: { latitude: 18.5204, longitude: 73.8567 },
        }
      : {}),
  });
  this.page = await this.context.newPage();
  this.searchAction = new SearchAction(this.page, expect);
  this.paintingCleaningAction = new PaintingCleaningAction(this.page, expect);
  this.referAndEarnAction = new ReferAndEarnAction(this.page, expect);
  this.packersMoversAction = new PackersMoversAction(this.page, expect);
  this.blogAction = new BlogAction(this.page, expect);
});

After(async function () {
  if (this.context) {
    await this.context.close();
  }
  if (this.browser) {
    await this.browser.close();
  }
});
