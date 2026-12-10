const { After, Before, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium } = require('@playwright/test');
const { TenantPlansPage } = require('../tests/PageObject/TenantPlansPage');
const testData = require('../test-data/tenant-plans.json');

setDefaultTimeout(150000);

Before({ tags: '@tenantPlans' }, async function () {
    this.browser = await chromium.launch({ headless: false });
    this.context = await this.browser.newContext();
    this.page = await this.context.newPage();
    this.tenantPlans = new TenantPlansPage(this.page);
    this.testData = testData;
});

After({ tags: '@tenantPlans' }, async function () {
    if (this.context) {
        await this.context.close();
    }
    if (this.browser) {
        await this.browser.close();
    }
});
