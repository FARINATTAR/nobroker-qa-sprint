const { Given, Then, When } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { readCombinedCaseData } = require('../../utils/mehakDataHelper.js');

Given('I open the NoBroker Contact Us page', async function () {
  await this.contactUsAction.open();
});

Then('the Contact Us page should show the official support channels', async function () {
  await this.contactUsAction.expectContactChannels({
    supportEmail: 'assist@nobroker.in',
    mediaEmail: 'media@nobroker.in',
    supportPhone: '+919241700000',
  });
});

Then(
  'the Contact Us page should display the following support channels:',
  async function (dataTable) {
    const [expectedChannels] = dataTable.hashes();
    await this.contactUsAction.expectContactChannels(expectedChannels);
  }
);

Then(
  'the Contact Us page should display visible social links for:',
  async function (dataTable) {
    const domains = dataTable.hashes().map((row) => row.domain);
    await this.contactUsAction.expectSocialDomains(domains);
  }
);

When(
  'I verify Contact Us details from Excel file {string} sheet {string} and JSON file {string} for {string}',
  async function (excelPath, sheetName, jsonPath, testCaseId) {
    this.contactUsData = readCombinedCaseData(excelPath, sheetName, jsonPath, testCaseId);
  }
);

Then(
  'the Contact Us channels, social links, and tab navigation should match the data files',
  async function () {
    await this.contactUsAction.expectContactChannels(this.contactUsData);
    await this.contactUsAction.expectSocialDomains(this.contactUsData.socialDomains);
    await this.contactUsAction.switchSidebarTab(
      this.contactUsData.menuTab,
      this.contactUsData.expectedTabHeading
    );
  }
);

When(
  'I switch the About sidebar tab to {string} expecting {string}',
  async function (tabName, expectedHeading) {
    await this.contactUsAction.switchSidebarTab(tabName, expectedHeading);
  }
);

Then(
  'the Contact Us page should render without horizontal overflow across dynamic viewports',
  async function () {
    const viewports = [
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1366, height: 768 },
    ];
    await this.contactUsAction.expectResponsiveWithoutOverflow(viewports);
  }
);

When('I navigate to the invalid Contact Us path {string}', async function (invalidPath) {
  this.invalidContactResponse = await this.contactUsAction.openInvalidPath(invalidPath);
});

Then(
  'the Contact Us page should not load and a 404 status should be returned',
  async function () {
    expect(this.invalidContactResponse).toBeTruthy();
    expect(this.invalidContactResponse.status()).toBe(404);
    expect(this.page.url()).toContain('/404');
  }
);
