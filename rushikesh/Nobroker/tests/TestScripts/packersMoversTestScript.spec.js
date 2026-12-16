const { test, expect } = require('@playwright/test');
const { PackersMoversAction } = require('../PageAction/PackersMoversAction.spec');

const HOME_URL = 'https://www.nobroker.in/';
const PACKERS_MOVERS_URL = 'https://www.nobroker.in/packers-and-movers';

test.describe('NoBroker Packers & Movers Automation', () => {
  // TC_01 - STATIC TEST CASE
  test('TC_01 [Static] - Verify Packers and Movers page opens without logging in', async ({ page }) => {
    const packersAction = new PackersMoversAction(page, expect);

    await packersAction.openNoBrokerHomePage(HOME_URL);
    await packersAction.verifyUserNotLoggedIn();
    await packersAction.navigateToPackersAndMoversViaMenu();
    await packersAction.verifyPackersAndMoversPageAndFormVisible();
  });

  // TC_02 - POSITIVE TEST CASE
  test('TC_02 [Positive] - Verify selecting valid pickup and drop locations for Within City shifting', async ({ page }) => {
    const packersAction = new PackersMoversAction(page, expect);

    await packersAction.openPackersAndMoversDirectly(PACKERS_MOVERS_URL);
    await packersAction.selectWithinCityShifting();
    await packersAction.selectWithinCityName('Bangalore');
    await packersAction.enterPickupLocality('Koramangala');
    await packersAction.enterDropLocality('Whitefield');
    await packersAction.clickCheckPrices();
    await packersAction.verifyMovedToNextStep();
  });

  // TC_03 - PARAMETERIZED TEST CASE
  const betweenCityRoutes = [
    { tdId: 'TD_01', fromCity: 'Pune', toCity: 'Mumbai' },
    { tdId: 'TD_02', fromCity: 'Bangalore', toCity: 'Chennai' },
    { tdId: 'TD_03', fromCity: 'Hyderabad', toCity: 'Pune' },
  ];

  for (const route of betweenCityRoutes) {
    test(`TC_03 [Parameterized] ${route.tdId} - Verify Between Cities shifting from ${route.fromCity} to ${route.toCity}`, async ({ page }) => {
      const packersAction = new PackersMoversAction(page, expect);

      await packersAction.openPackersAndMoversDirectly(PACKERS_MOVERS_URL);
      await packersAction.selectBetweenCitiesShifting();
      await packersAction.selectBetweenCitiesRoute(route.fromCity, route.toCity);
      await packersAction.selectShiftingDateIfVisible();
      await packersAction.clickCheckPrices();
      await packersAction.verifyMovedToNextStep();
    });
  }

  // TC_04 - NEGATIVE TEST CASE
  test('TC_04 [Negative] - Verify clicking Check Prices without pickup and drop locations shows validation errors', async ({ page }) => {
    const packersAction = new PackersMoversAction(page, expect);

    await packersAction.openPackersAndMoversDirectly(PACKERS_MOVERS_URL);
    await packersAction.selectWithinCityShifting();
    await packersAction.selectWithinCityName('Bangalore');
    await packersAction.clickCheckPrices();
    await packersAction.verifyEmptyPickupAndDropValidation();
  });

  // TC_05 - BDD TEST CASE
  test('TC_05 [BDD] - Verify guest user can select shifting locations and proceed using Check Prices', async ({ page }) => {
    const packersAction = new PackersMoversAction(page, expect);

    await test.step('Given a guest user opens NoBroker without logging in and navigates to Packers and Movers', async () => {
      await packersAction.openNoBrokerHomePage(HOME_URL);
      await packersAction.verifyUserNotLoggedIn();
      await packersAction.navigateToPackersAndMoversViaMenu();
      await packersAction.verifyPackersAndMoversPageAndFormVisible();
    });

    await test.step('When the guest selects Within City in Bangalore with Koramangala and Whitefield and clicks Check Prices', async () => {
      await packersAction.selectWithinCityShifting();
      await packersAction.selectWithinCityName('Bangalore');
      await packersAction.enterPickupLocality('Koramangala');
      await packersAction.enterDropLocality('Whitefield');
      await packersAction.clickCheckPrices();
    });

    await test.step('Then the next booking step or login prompt is displayed', async () => {
      await packersAction.verifyMovedToNextStep();
    });
  });
});
