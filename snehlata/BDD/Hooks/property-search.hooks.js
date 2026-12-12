const { After, Before, setDefaultTimeout } = require('@cucumber/cucumber');
const { PropertySearchPage } = require('../tests/PageObject/PropertySearchPage');
const {
    captureFailureArtifacts,
    closeBrowserSession,
    createBrowserSession
} = require('../tests/Utils/BrowserUtils');
const testData = require('../test-data/property-search.json');

setDefaultTimeout(150000);

Before({ tags: '@propertySearch' }, async function () {
    const session = await createBrowserSession();
    this.browser = session.browser;
    this.context = session.context;
    this.page = session.page;
    this.propertySearch = new PropertySearchPage(this.page);
    this.testData = testData;
});

After({ tags: '@propertySearch' }, async function ({ result, pickle }) {
    if (result?.status === 'FAILED') {
        await captureFailureArtifacts(this.page, pickle.name);
    }
    await closeBrowserSession(this);
});
