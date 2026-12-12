const { After, Before, setDefaultTimeout } = require('@cucumber/cucumber');
const { BasePage } = require('../tests/BaseClass/BasePage');
const { RentReceiptPage } = require('../tests/PageObject/PageObject');
const {
    captureFailureArtifacts,
    closeBrowserSession,
    createBrowserSession
} = require('../tests/Utils/BrowserUtils');
const testData = require('../test-data/rent-receipt.json');

setDefaultTimeout(150000);

Before({ tags: '@rentReceipt' }, async function () {
    const session = await createBrowserSession();
    this.browser = session.browser;
    this.context = session.context;
    this.page = session.page;
    this.base = new BasePage(this.page);
    this.receipt = new RentReceiptPage(this.page);
    this.testData = testData;

    await this.base.openWebsite();
    await this.base.waitForPage();
});

After({ tags: '@rentReceipt' }, async function ({ result, pickle }) {
    if (result?.status === 'FAILED') {
        await captureFailureArtifacts(this.page, pickle.name);
    }
    await closeBrowserSession(this);
});
