const { After, Before, setDefaultTimeout } = require('@cucumber/cucumber');
const { HomeServicesPage } = require('../tests/PageObject/HomeServicesPage');
const {
    captureFailureArtifacts,
    closeBrowserSession,
    createBrowserSession
} = require('../tests/Utils/BrowserUtils');
const testData = require('../test-data/home-services.json');

setDefaultTimeout(150000);

Before({ tags: '@homeServices' }, async function () {
    const session = await createBrowserSession();
    this.browser = session.browser;
    this.context = session.context;
    this.page = session.page;
    this.homeServices = new HomeServicesPage(this.page);
    this.testData = testData;
});

After({ tags: '@homeServices' }, async function ({ result, pickle }) {
    if (result?.status === 'FAILED') {
        await captureFailureArtifacts(this.page, pickle.name);
    }
    await closeBrowserSession(this);
});
