const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { readJson, readCsv, getRowByCaseId } = require('../../utils/dataReader');

const flData = readJson('test-data/freeListingData.json');
const flRows = readCsv('test-data/freeListingData.csv');

function buildNameValue(row) {
  return row.nameFillChar.repeat(Number(row.inputLength));
}

Given('I open the NoBroker homepage', async function () {
  await this.freeListingPage.openHomePage();
});

When('I click on Post Free Property Ad', async function () {
  await expect(this.freeListingPage.postFreeAdLink).toContainText(flData.homepageNavCase.ctaText);
  await this.freeListingPage.clickPostFreePropertyAd();
});

Then('the Free Property Listing page should open', async function () {
  await expect(this.page).toHaveURL(new RegExp(flData.homepageNavCase.expectedPath, 'i'));
  await expect(this.freeListingPage.pageHeading).toContainText(
    flData.homepageNavCase.expectedHeading
  );
});

Given('I open the Free Property Listing page', async function () {
  await this.freeListingPage.openListingPage();
});

When('I choose property type for {string}', async function (datasetId) {
  const switchCase = flData.adTypeSwitchCases[datasetId];
  expect(switchCase, `Switch dataset not found: ${datasetId}`).toBeDefined();
  await this.freeListingPage.selectPropertyType(switchCase.propertyType);
});

Then('Ad Type list should match {string}', async function (datasetId) {
  const switchCase = flData.adTypeSwitchCases[datasetId];
  expect(switchCase, `Switch dataset not found: ${datasetId}`).toBeDefined();
  const options = await this.freeListingPage.getVisibleAdTypes();
  expect(options).toEqual(switchCase.expectedAdTypes);
});

When('I select city, property type, and ad type', async function () {
  const blankCase = flData.blankValidationCase;
  await this.freeListingPage.selectCity(blankCase.city);
  await this.freeListingPage.selectPropertyType(blankCase.propertyType);
  await this.freeListingPage.selectAdType(blankCase.adType);
});

When('I leave Name and Mobile blank', async function () {
  await expect(this.freeListingPage.nameInput).toHaveValue('');
  await expect(this.freeListingPage.mobileInput).toHaveValue('');
});

When('I click Start Posting Your Ad', async function () {
  await this.freeListingPage.submitAdForm();
});

Then('form should not submit and should show blank field errors', async function () {
  await expect(this.page).toHaveURL(new RegExp(flData.homepageNavCase.expectedPath, 'i'));
  const formText = await this.freeListingPage.getFormText();
  for (const errorText of flData.blankValidationCase.expectedErrors) {
    expect(formText).toContain(errorText);
  }
});

When('I fill the property form with {string}', async function (datasetId) {
  const row = getRowByCaseId(flRows, datasetId);
  await this.freeListingPage.selectCity(row.city);
  await this.freeListingPage.selectPropertyType(row.propertyType);
  await this.freeListingPage.selectAdType(row.adType);
  await this.freeListingPage.fillNameAndMobile(row.name, row.mobile);
});

Then(
  'form should stay blocked and show error for {string}',
  async function (datasetId) {
    const row = getRowByCaseId(flRows, datasetId);
    await expect(this.page).toHaveURL(new RegExp(flData.homepageNavCase.expectedPath, 'i'));
    const formText = await this.freeListingPage.getFormText();
    expect(formText).toContain(row.expectedError);
  }
);

When('I type long name for {string}', async function (datasetId) {
  const row = getRowByCaseId(flRows, datasetId);
  this.layoutBefore = await this.freeListingPage.getNameLayoutMetrics();
  await this.freeListingPage.fillNameAndMobile(buildNameValue(row), '');
});

Then(
  'Name box should allow only max length for {string} without UI breaking',
  async function (datasetId) {
    const row = getRowByCaseId(flRows, datasetId);
    const actualValue = await this.freeListingPage.getValue(this.freeListingPage.nameInput);
    const after = await this.freeListingPage.getNameLayoutMetrics();

    expect(actualValue).toHaveLength(Number(row.expectedMaxLength));
    expect(after.inputWidth).toBeCloseTo(this.layoutBefore.inputWidth, 1);
    expect(after.inputRight).toBeLessThanOrEqual(after.formRight + 1);
    expect(after.hasDocumentOverflow).toBe(false);
  }
);
