const { test, expect } = require('@playwright/test');
const { SearchAction } = require('../PageAction/SearchAction.spec');

const BASE_URL = 'https://www.nobroker.in/';

test.describe('NoBroker Search Automatiomn', () => {
  // 1. STATIC TEST CASE (TC_01)
  test('1. [Static] TC_01 - Search Buy properties in Pune near Deccan Corner', async ({ page }) => {
    const searchAction = new SearchAction(page, expect);

    await searchAction.openHomePage(BASE_URL);
    await searchAction.selectPropertyCategory('Buy');
    await searchAction.selectCity('Pune');
    await searchAction.enterAndSelectLandmark('deccan corner');
    await searchAction.clickSearch();

    await searchAction.verifyResultsDisplayed('/property/sale/pune');
    await expect(searchAction.searchObj.resultsHeading).toContainText(/Deccan Corner/i);
  });

  // 2. PARAMETERIZED TEST CASE (TC_01, TC_02, TC_03)
  const searchScenarios = [
    { tcId: 'TC_01', category: 'Buy', city: 'Pune', landmark: 'deccan corner', expectedUrlPart: '/property/sale/pune' },
    { tcId: 'TC_02', category: 'Rent', city: 'Pune', landmark: 'deccan corner', expectedUrlPart: '/property/rent/pune' },
    { tcId: 'TC_03', category: 'Commercial', city: 'Pune', landmark: 'deccan corner', expectedUrlPart: '/property/commercial/rent/pune' },
  ];

  for (const data of searchScenarios) {
    test(`2. [Parameterized] ${data.tcId} - Search ${data.category} properties in ${data.city} near ${data.landmark}`, async ({ page }) => {
      const searchAction = new SearchAction(page, expect);

      await searchAction.openHomePage(BASE_URL);
      await searchAction.selectPropertyCategory(data.category);
      await searchAction.selectCity(data.city);
      await searchAction.enterAndSelectLandmark(data.landmark);
      await searchAction.clickSearch();

      await searchAction.verifyResultsDisplayed(data.expectedUrlPart);
    });
  }

  // 3. POSITIVE TEST CASE (TC_06 + TC_08 + TC_09)
  test('3. [Positive] TC_06/08/09 - Buy 1 BHK properties with Semi Furnishing and 2 Wheeler Parking filters', async ({ page }) => {
    const searchAction = new SearchAction(page, expect);

    await searchAction.openHomePage(BASE_URL);
    await searchAction.selectPropertyCategory('Buy');
    await searchAction.selectCity('Pune');
    await searchAction.enterAndSelectLandmark('deccan corner');
    await searchAction.selectBhkType('1 BHK');
    await searchAction.clickSearch();

    await searchAction.verifyResultsDisplayed('/property/sale/pune');
    await searchAction.applyFurnishingFilter('Semi');
    await searchAction.applyParkingFilter('2 Wheeler');
  });

  // 4. NEGATIVE TEST CASE (TC_04)
  test('4. [Negative] TC_04 - Delete selected landmark using X button and verify search does not navigate without landmark', async ({ page }) => {
    const searchAction = new SearchAction(page, expect);

    await searchAction.openHomePage(BASE_URL);
    await searchAction.selectPropertyCategory('Buy');
    await searchAction.selectCity('Pune');
    await searchAction.enterAndSelectLandmark('deccan corner');

    // Click 'x' on the landmark chip and verify it is deleted
    await searchAction.removeSelectedLandmark('Deccan Corner');

    // Negative assertion: clicking Search without any landmark keeps user on homepage
    await searchAction.clickSearch();
    await expect(page).toHaveURL(/^https:\/\/www\.nobroker\.in\/?$/);
  });

  // 5. BDD TEST CASE (TC_10)
  test('5. [BDD] TC_10 - Sort Buy property results by Newest First', async ({ page }) => {
    const searchAction = new SearchAction(page, expect);

    await test.step('Given the user is on the NoBroker home page with Buy selected for Pune', async () => {
      await searchAction.openHomePage(BASE_URL);
      await searchAction.selectPropertyCategory('Buy');
      await searchAction.selectCity('Pune');
    });

    await test.step('When the user enters Deccan Corner landmark and clicks Search', async () => {
      await searchAction.enterAndSelectLandmark('deccan corner');
      await searchAction.clickSearch();
      await searchAction.verifyResultsDisplayed('/property/sale/pune');
    });

    await test.step('And the user sorts the results by Posted On (Newest First)', async () => {
      await searchAction.sortResultsBy('Posted On (Newest First)');
    });

    await test.step('Then the sorted results and property cards are displayed', async () => {
      await expect(searchAction.searchObj.sortByContainer).toContainText('Posted On (Newest First)');
      const count = await searchAction.searchObj.propertyCards.count();
      expect(count).toBeGreaterThan(0);
    });
  });
});
