const { test, expect } = require('@playwright/test');
const RentAgreementPage = require('../PageObject/RentAgreementPage');
const { readJson, readCsv } = require('../../utils/dataReader');

const raData = readJson('test-data/rentAgreementData.json');
const raRows = readCsv('test-data/rentAgreementData.csv');

test.describe('TS_RentAgreement_01 - NoBroker Rent Agreement', () => {
  let rentAgreementPage;

  test.beforeEach(async ({ page }) => {
    rentAgreementPage = new RentAgreementPage(page);
  });

  test('@TC_RA_01 @Positive @Static displays Pune stamp duty, registration fees, and biometric details', async () => {
    const expected = raData.puneStaticCase;
    await rentAgreementPage.openCityPage(expected.route);

    const bodyText = await rentAgreementPage.getPageBodyText();
    const lowerText = bodyText.toLowerCase();

    expect(bodyText).toContain(expected.stampDuty);
    for (const fee of expected.registrationFees) {
      expect(bodyText).toContain(fee);
    }
    for (const keyword of expected.biometricKeywords) {
      expect(lowerText).toContain(keyword);
    }
  });

  for (const [datasetId, cityCase] of Object.entries(raData.cityFlowCases)) {
    test(`@TC_RA_02 @Positive @Dynamic @Parameterized [${datasetId}] navigates to ${cityCase.city} URL and opens mobile login modal`, async ({
      page,
    }) => {
      await rentAgreementPage.openMainPage();
      await rentAgreementPage.selectCityFromPopup(cityCase.city);
      await expect(page).toHaveURL(new RegExp(cityCase.expectedUrlPart, 'i'));

      await expect(rentAgreementPage.startCreatingButton).toContainText(cityCase.ctaText);
      await rentAgreementPage.clickStartCreatingAgreement();
      await expect(rentAgreementPage.loginPhoneInput).toBeVisible();
    });
  }

  for (const row of raRows.filter((r) => r.testCaseId === 'TC_RA_03')) {
    test(`@TC_RA_03 @Positive @DataDriven @Parameterized [${row.caseId}] calculates agreement cost for ${row.city}`, async () => {
      await rentAgreementPage.openCityPage(row.route);
      await rentAgreementPage.fillCostCalculator({
        monthlyRent: row.monthlyRent,
        depositAmount: row.depositAmount,
        duration: row.duration,
      });

      await expect
        .poll(async () => rentAgreementPage.getTotalAgreementAmount(), { timeout: 10000 })
        .toBeGreaterThan(0);
      await expect(rentAgreementPage.createAgreementButton).toBeEnabled();
    });
  }

  for (const row of raRows.filter((r) => r.testCaseId === 'TC_RA_04')) {
    test(`@TC_RA_04 @Negative @DataDriven [${row.caseId}] validates cost calculator negative input (${row.monthlyRent})`, async () => {
      await rentAgreementPage.openCityPage(row.route);

      if (row.expectedOutcome === 'text_blocked') {
        await rentAgreementPage.typeInRentField(row.monthlyRent);
        await expect(rentAgreementPage.rentInput).toHaveValue('');
      } else {
        await rentAgreementPage.fillCostCalculator({
          monthlyRent: row.monthlyRent,
          depositAmount: row.depositAmount,
          duration: row.duration,
        });
        expect(await rentAgreementPage.getTotalAgreementAmount()).toBe(0);
        await expect(rentAgreementPage.createAgreementButton).toBeDisabled();
      }
    });
  }

  for (const [datasetId, faqCase] of Object.entries(raData.faqCases)) {
    test(`@TC_RA_05 @Negative @DataDriven @Parameterized [${datasetId}] expands FAQ accordion and matches ${faqCase.city} localization`, async () => {
      await rentAgreementPage.openCityPage(faqCase.route);
      const result = await rentAgreementPage.testFaqAccordionAndGetText();

      expect(result.firstExpanded).toBe(true);
      expect(result.secondExpandedText.length).toBeGreaterThan(0);
      expect(result.combinedText.toLowerCase()).toContain(faqCase.city.toLowerCase());
      expect(result.combinedText.toLowerCase()).not.toContain(faqCase.unexpectedCity.toLowerCase());
    });
  }
});
