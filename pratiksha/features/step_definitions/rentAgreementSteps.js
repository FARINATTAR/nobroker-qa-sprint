const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { readJson } = require('../../utils/dataReader');

const raData = readJson('test-data/rentAgreementData.json');

Given('I open the Pune Rent Agreement page', async function () {
  await this.rentAgreementPage.openCityPage(raData.puneStaticCase.route);
});

When('I review the stamp duty, registration fee, and biometric details', async function () {
  this.raPageText = await this.rentAgreementPage.getPageBodyText();
});

Then('the page should show the expected Pune legal and biometric details', async function () {
  const expected = raData.puneStaticCase;
  const lowerText = this.raPageText.toLowerCase();

  expect(this.raPageText).toContain(expected.stampDuty);
  for (const fee of expected.registrationFees) {
    expect(this.raPageText).toContain(fee);
  }
  for (const keyword of expected.biometricKeywords) {
    expect(lowerText).toContain(keyword);
  }
});

Given('I open the main Rent Agreement page', async function () {
  await this.rentAgreementPage.openMainPage();
});

When('I select the city for {string} from the city popup', async function (datasetId) {
  const cityCase = raData.cityFlowCases[datasetId];
  expect(cityCase, `City dataset not found: ${datasetId}`).toBeDefined();
  await this.rentAgreementPage.selectCityFromPopup(cityCase.city);
});

Then('the page should navigate to the city URL for {string}', async function (datasetId) {
  const cityCase = raData.cityFlowCases[datasetId];
  expect(cityCase, `City dataset not found: ${datasetId}`).toBeDefined();
  await expect(this.page).toHaveURL(new RegExp(cityCase.expectedUrlPart, 'i'));
});

When('I click the Create Agreement button for {string}', async function (datasetId) {
  const cityCase = raData.cityFlowCases[datasetId];
  expect(cityCase, `City dataset not found: ${datasetId}`).toBeDefined();
  await expect(this.rentAgreementPage.startCreatingButton).toContainText(cityCase.ctaText);
  await this.rentAgreementPage.clickStartCreatingAgreement();
});

Then('the mobile login popup should appear', async function () {
  await expect(this.rentAgreementPage.loginPhoneInput).toBeVisible();
});

Given('I open the Rent Agreement city page for {string}', async function (datasetId) {
  const faqCase = raData.faqCases[datasetId];
  expect(faqCase, `FAQ dataset not found: ${datasetId}`).toBeDefined();
  await this.rentAgreementPage.openCityPage(faqCase.route);
});

When('I expand the FAQ items on the page', async function () {
  this.faqResult = await this.rentAgreementPage.testFaqAccordionAndGetText();
});

Then('the FAQ accordion should expand smoothly', async function () {
  expect(this.faqResult.firstExpanded).toBe(true);
  expect(this.faqResult.secondExpandedText.length).toBeGreaterThan(0);
});

Then(
  'the FAQ content should match the city for {string} and not show another city',
  async function (datasetId) {
    const faqCase = raData.faqCases[datasetId];
    expect(faqCase, `FAQ dataset not found: ${datasetId}`).toBeDefined();
    expect(this.faqResult.combinedText.toLowerCase()).toContain(faqCase.city.toLowerCase());
    expect(this.faqResult.combinedText.toLowerCase()).not.toContain(
      faqCase.unexpectedCity.toLowerCase()
    );
  }
);
