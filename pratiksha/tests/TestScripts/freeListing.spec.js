const { test, expect } = require('@playwright/test');
const FreeListingPage = require('../PageObject/FreeListingPage');
const { readJson, readCsv } = require('../../utils/dataReader');

const flData = readJson('test-data/freeListingData.json');
const flRows = readCsv('test-data/freeListingData.csv');

test.describe('TS_FreeListing_04 - NoBroker Free Property Listing', () => {
  let freeListingPage;

  test.beforeEach(async ({ page }) => {
    freeListingPage = new FreeListingPage(page);
  });

  test('@TC_FL_01 @Positive navigates to Free Property Listing page from homepage', async ({
    page,
  }) => {
    await freeListingPage.openHomePage();
    await expect(freeListingPage.postFreeAdLink).toContainText(flData.homepageNavCase.ctaText);
    await freeListingPage.clickPostFreePropertyAd();

    await expect(page).toHaveURL(new RegExp(flData.homepageNavCase.expectedPath, 'i'));
    await expect(freeListingPage.pageHeading).toContainText(
      flData.homepageNavCase.expectedHeading
    );
  });

  test('@TC_FL_03 @Positive updates Ad Type dynamically between Residential and Commercial', async () => {
    const resCase = flData.adTypeSwitchCases.DD_FL_03_01;
    const comCase = flData.adTypeSwitchCases.DD_FL_03_02;

    await freeListingPage.openListingPage();
    await freeListingPage.selectPropertyType(resCase.propertyType);
    expect(await freeListingPage.getVisibleAdTypes()).toEqual(resCase.expectedAdTypes);

    await freeListingPage.selectPropertyType(comCase.propertyType);
    expect(await freeListingPage.getVisibleAdTypes()).toEqual(comCase.expectedAdTypes);

    await freeListingPage.selectPropertyType(resCase.propertyType);
    expect(await freeListingPage.getVisibleAdTypes()).toEqual(resCase.expectedAdTypes);
  });

  test('@TC_FL_04 @Negative blocks blank Name and Mobile with inline error messages', async ({
    page,
  }) => {
    const blankCase = flData.blankValidationCase;

    await freeListingPage.openListingPage();
    await freeListingPage.selectCity(blankCase.city);
    await freeListingPage.selectPropertyType(blankCase.propertyType);
    await freeListingPage.selectAdType(blankCase.adType);
    await freeListingPage.submitAdForm();

    await expect(page).toHaveURL(new RegExp(flData.homepageNavCase.expectedPath, 'i'));
    const formText = await freeListingPage.getFormText();
    for (const errorText of blankCase.expectedErrors) {
      expect(formText).toContain(errorText);
    }
  });

  for (const row of flRows.filter((r) => r.testCaseId === 'TC_FL_06')) {
    test(`@TC_FL_06 @Negative [${row.caseId}] displays inline error for short mobile ${row.mobile}`, async ({
      page,
    }) => {
      test.fail(
        true,
        'Known site bug: short mobile number blocks submission without displaying "Enter valid mobile number" inline text.'
      );
      await freeListingPage.openListingPage();
      await freeListingPage.selectCity(row.city);
      await freeListingPage.selectPropertyType(row.propertyType);
      await freeListingPage.selectAdType(row.adType);
      await freeListingPage.fillNameAndMobile(row.name, row.mobile);
      await freeListingPage.submitAdForm();

      await expect(page).toHaveURL(new RegExp(flData.homepageNavCase.expectedPath, 'i'));
      const formText = await freeListingPage.getFormText();
      expect(formText).toContain(row.expectedError);
    });
  }

  for (const row of flRows.filter((r) => r.testCaseId === 'TC_FL_09')) {
    test(`@TC_FL_09 @Positive [${row.caseId}] enforces max length ${row.expectedMaxLength} on Name (${row.inputLength} chars)`, async () => {
      await freeListingPage.openListingPage();
      const before = await freeListingPage.getNameLayoutMetrics();

      await freeListingPage.fillNameAndMobile(row.nameFillChar.repeat(Number(row.inputLength)), '');
      const actualValue = await freeListingPage.getValue(freeListingPage.nameInput);
      const after = await freeListingPage.getNameLayoutMetrics();

      expect(actualValue).toHaveLength(Number(row.expectedMaxLength));
      expect(after.inputWidth).toBeCloseTo(before.inputWidth, 1);
      expect(after.inputRight).toBeLessThanOrEqual(after.formRight + 1);
      expect(after.hasDocumentOverflow).toBe(false);
    });
  }
});
