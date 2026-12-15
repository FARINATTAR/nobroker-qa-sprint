const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { readJson, readCsv, getRowByCaseId } = require('../../utils/dataReader');

const raData = readJson('test-data/rentAgreementData.json');
const raRows = readCsv('test-data/rentAgreementData.csv');

Given('I open the Pune Rent Agreement page', async function () {
  await this.rentAgreementPage.openCityPage(raData.puneStaticCase.route);
});

When('I read the Pune Rent Agreement page details', async function () {
  this.raPageText = await this.rentAgreementPage.getPageBodyText();
});

Then('Pune stamp duty, registration fee, and biometric details should be visible', async function () {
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

When('I pick the city for {string} from the popup', async function (datasetId) {
  const cityCase = raData.cityFlowCases[datasetId];
  expect(cityCase, `City dataset not found: ${datasetId}`).toBeDefined();
  await this.rentAgreementPage.selectCityFromPopup(cityCase.city);
});

Then('the URL should change to the selected city {string}', async function (datasetId) {
  const cityCase = raData.cityFlowCases[datasetId];
  expect(cityCase, `City dataset not found: ${datasetId}`).toBeDefined();
  await expect(this.page).toHaveURL(new RegExp(cityCase.expectedUrlPart, 'i'));
});

When('I click Start Creating Agreement for {string}', async function (datasetId) {
  const cityCase = raData.cityFlowCases[datasetId];
  expect(cityCase, `City dataset not found: ${datasetId}`).toBeDefined();
  await expect(this.rentAgreementPage.startCreatingButton).toContainText(cityCase.ctaText);
  await this.rentAgreementPage.clickStartCreatingAgreement();
});

Then('the mobile login popup should open', async function () {
  await expect(this.rentAgreementPage.loginPhoneInput).toBeVisible();
});

Given('I open the Rent Agreement calculator page for {string}', async function (datasetId) {
  const row = getRowByCaseId(raRows, datasetId);
  await this.rentAgreementPage.openCityPage(row.route);
});

When('I fill rent, deposit, and duration for {string}', async function (datasetId) {
  const row = getRowByCaseId(raRows, datasetId);
  await this.rentAgreementPage.fillCostCalculator({
    monthlyRent: row.monthlyRent,
    depositAmount: row.depositAmount,
    duration: row.duration,
  });
});

Then(
  'total amount should update and Create Agreement button should enable for {string}',
  async function (_datasetId) {
    await expect
      .poll(async () => this.rentAgreementPage.getTotalAgreementAmount(), { timeout: 10000 })
      .toBeGreaterThan(0);
    await expect(this.rentAgreementPage.createAgreementButton).toBeEnabled();
  }
);

When('I try invalid calculator input for {string}', async function (datasetId) {
  const row = getRowByCaseId(raRows, datasetId);
  if (row.expectedOutcome === 'text_blocked') {
    await this.rentAgreementPage.typeInRentField(row.monthlyRent);
  } else {
    await this.rentAgreementPage.fillCostCalculator({
      monthlyRent: row.monthlyRent,
      depositAmount: row.depositAmount,
      duration: row.duration,
    });
  }
});

Then(
  'invalid input should stay blocked or button should stay disabled for {string}',
  async function (datasetId) {
    const row = getRowByCaseId(raRows, datasetId);
    if (row.expectedOutcome === 'text_blocked') {
      await expect(this.rentAgreementPage.rentInput).toHaveValue('');
    } else {
      expect(await this.rentAgreementPage.getTotalAgreementAmount()).toBe(0);
      await expect(this.rentAgreementPage.createAgreementButton).toBeDisabled();
    }
  }
);

Given('I open the Rent Agreement page for {string}', async function (datasetId) {
  const faqCase = raData.faqCases[datasetId];
  expect(faqCase, `FAQ dataset not found: ${datasetId}`).toBeDefined();
  await this.rentAgreementPage.openCityPage(faqCase.route);
});

When('I click to open the FAQ questions', async function () {
  this.faqResult = await this.rentAgreementPage.testFaqAccordionAndGetText();
});

Then('FAQ answers should expand on click', async function () {
  expect(this.faqResult.firstExpanded).toBe(true);
  expect(this.faqResult.secondExpandedText.length).toBeGreaterThan(0);
});

Then(
  'FAQ answers should belong to {string} city and not another city',
  async function (datasetId) {
    const faqCase = raData.faqCases[datasetId];
    expect(faqCase, `FAQ dataset not found: ${datasetId}`).toBeDefined();
    expect(this.faqResult.combinedText.toLowerCase()).toContain(faqCase.city.toLowerCase());
    expect(this.faqResult.combinedText.toLowerCase()).not.toContain(
      faqCase.unexpectedCity.toLowerCase()
    );
  }
);
