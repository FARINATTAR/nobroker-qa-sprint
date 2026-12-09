const { After, Before, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium, firefox, webkit } = require('@playwright/test');
const { BaseClass } = require('../../BaseLibrary/BaseClass');
const { RentReceiptPage } = require('../../PageObject/PageObject');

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

    this.browser = await browserType.launch({ headless: true });
    this.context = await this.browser.newContext({ acceptDownloads: true });
    this.page = await this.context.newPage();
    this.base = new BaseClass(this.page);
    this.receipt = new RentReceiptPage(this.page);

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
