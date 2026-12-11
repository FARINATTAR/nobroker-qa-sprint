const { test, expect } = require('@playwright/test');
const RentAgreementPage = require('../PageObject/RentAgreementPage');
const { readJson } = require('../../utils/dataReader');

const raData = readJson('test-data/rentAgreementData.json');

test.describe('TS_RentAgreement_01 - NoBroker Rent Agreement', () => {
  let rentAgreementPage;

  test.beforeEach(async ({ page }) => {
    rentAgreementPage = new RentAgreementPage(page);
  });

  test('@TC_RA_05 @Positive displays Pune stamp duty, registration fees, and biometric details', async () => {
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
    test(`@TC_RA_02 @Positive [${datasetId}] navigates to ${cityCase.city} URL and opens mobile login modal`, async ({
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

  for (const [datasetId, faqCase] of Object.entries(raData.faqCases)) {
    test(`@TC_RA_09 @Negative [${datasetId}] expands FAQ accordion and matches ${faqCase.city} localization`, async () => {
      await rentAgreementPage.openCityPage(faqCase.route);
      const result = await rentAgreementPage.testFaqAccordionAndGetText();

      expect(result.firstExpanded).toBe(true);
      expect(result.secondExpandedText.length).toBeGreaterThan(0);
      expect(result.combinedText.toLowerCase()).toContain(faqCase.city.toLowerCase());
      expect(result.combinedText.toLowerCase()).not.toContain(faqCase.unexpectedCity.toLowerCase());
    });
  }
});
