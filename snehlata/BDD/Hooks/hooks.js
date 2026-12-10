const { After, Before, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium, firefox, webkit } = require('@playwright/test');
const { BasePage } = require('../tests/BaseClass/BasePage');
const { RentReceiptPage } = require('../tests/PageObject/PageObject');
const testData = require('../test-data/rent-receipt.json');

const browserTypes = { chromium, firefox, webkit };

setDefaultTimeout(150000);

Before(async function () {
    const browserName = process.env.PLAYWRIGHT_BROWSER || 'chromium';
    const browserType = browserTypes[browserName];

    if (!browserType) {
        throw new Error(
            `Unsupported PLAYWRIGHT_BROWSER "${browserName}". Use chromium, firefox, or webkit.`
        );
    }

    const headless = process.env.HEADLESS !== 'false';
    this.browser = await browserType.launch({ headless });
    this.context = await this.browser.newContext({ acceptDownloads: true });
    this.page = await this.context.newPage();
    this.base = new BasePage(this.page);
    this.receipt = new RentReceiptPage(this.page);
    this.testData = testData;

    await this.base.openWebsite();
    await this.base.waitForPage();
});

After(async function () {
    if (this.context) {
        await this.context.close();
    }
    if (this.browser) {
        await this.browser.close();
    }
});
