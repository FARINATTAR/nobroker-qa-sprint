const { After, Before, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium } = require('@playwright/test');
const { HomeServicesPage } = require('../tests/PageObject/HomeServicesPage');
const testData = require('../test-data/home-services.json');

setDefaultTimeout(150000);

Before({ tags: '@homeServices' }, async function () {
    this.browser = await chromium.launch({ headless: false });
    this.context = await this.browser.newContext();
    this.page = await this.context.newPage();
    this.homeServices = new HomeServicesPage(this.page);
    this.testData = testData;
});

After({ tags: '@homeServices' }, async function () {
    if (this.context) {
        await this.context.close();
    }
    if (this.browser) {
        await this.browser.close();
    }
});
