const { After, Before, setDefaultTimeout } = require('@cucumber/cucumber');
const { BuyerPlansPage } = require('../tests/PageObject/BuyerPlansPage');
const {
    captureFailureArtifacts,
    closeBrowserSession,
    createBrowserSession
} = require('../tests/Utils/BrowserUtils');
const testData = require('../test-data/buyer-plans.json');

setDefaultTimeout(150000);

Before({ tags: '@buyerPlans' }, async function () {
    const session = await createBrowserSession();
    this.browser = session.browser;
    this.context = session.context;
    this.page = session.page;
    this.buyerPlans = new BuyerPlansPage(this.page);
    this.testData = testData;
});

After({ tags: '@buyerPlans' }, async function ({ result, pickle }) {
    if (result?.status === 'FAILED') {
        await captureFailureArtifacts(this.page, pickle.name);
    }
    await closeBrowserSession(this);
});
