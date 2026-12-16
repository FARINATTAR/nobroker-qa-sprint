const { After, Before, setDefaultTimeout } = require('@cucumber/cucumber');
const { TenantPlansPage } = require('../tests/PageObject/TenantPlansPage');
const {
    captureFailureArtifacts,
    closeBrowserSession,
    createBrowserSession
} = require('../tests/Utils/BrowserUtils');
const testData = require('../test-data/tenant-plans.json');

setDefaultTimeout(150000);

Before({ tags: '@tenantPlans' }, async function () {
    const session = await createBrowserSession();
    this.browser = session.browser;
    this.context = session.context;
    this.page = session.page;
    this.tenantPlans = new TenantPlansPage(this.page);
    this.testData = testData;
});

After({ tags: '@tenantPlans' }, async function ({ result, pickle }) {
    if (result?.status === 'FAILED') {
        await captureFailureArtifacts(this.page, pickle.name);
    }
    await closeBrowserSession(this);
});
