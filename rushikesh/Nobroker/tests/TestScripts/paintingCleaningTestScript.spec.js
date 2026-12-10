const { test, expect } = require('@playwright/test');
const { PaintingCleaningAction } = require('../PageAction/PaintingCleaningAction.spec');

const HOME_URL = 'https://www.nobroker.in/';
const PAINTING_CLEANING_URL = 'https://www.nobroker.in/home-services?nbFr=HOME-TILE-RENT';

test.describe('NoBroker Painting & Cleaning Automation (Humanized POM)', () => {
  // PC_01 - STATIC TEST CASE
  test('PC_01 [Static] - Verify Painting & Cleaning page opens without logging in', async ({ page }) => {
    const paintingCleaning = new PaintingCleaningAction(page, expect);

    await paintingCleaning.openNoBrokerHomePage(HOME_URL);
    await paintingCleaning.openPaintingAndCleaningFromHome();
    await paintingCleaning.verifyPaintingAndCleaningOpenWithoutLogin();
  });

  // PC_02 - PARAMETERIZED TEST CASE
  const cityTestData = [
    { cityName: 'Pune', citySlug: 'pune' },
    { cityName: 'Mumbai', citySlug: 'mumbai' },
    { cityName: 'Bangalore', citySlug: 'bangalore' },
  ];

  for (const cityData of cityTestData) {
    test(`PC_02 [Parameterized] - Verify selecting ${cityData.cityName} on Painting & Cleaning page`, async ({ page }) => {
      const paintingCleaning = new PaintingCleaningAction(page, expect);

      await paintingCleaning.openPaintingAndCleaningPage(PAINTING_CLEANING_URL);
      await paintingCleaning.selectCityFromModal(cityData.cityName);
      await paintingCleaning.verifySelectedCity(cityData.citySlug, cityData.cityName);
    });
  }

  // Geolocation context for Pune cleaning service listing & details tests (PC_03, PC_04, PC_05)
  test.describe('Cleaning Services Package, Booking Gate & Details (Pune)', () => {
    test.use({
      permissions: ['geolocation'],
      geolocation: { latitude: 18.5204, longitude: 73.8567 },
    });

    // PC_03 - POSITIVE TEST CASE
    test('PC_03 [Positive] - Verify adding a cleaning package to cart without login', async ({ page }) => {
      const paintingCleaning = new PaintingCleaningAction(page, expect);

      await paintingCleaning.openBathroomCleaningServices('pune');
      await paintingCleaning.addCleaningPackageWithoutLogin();
      await paintingCleaning.verifyPackageAddedToCartFlow();
    });

    // PC_04 - NEGATIVE TEST CASE
    test('PC_04 [Negative] - Verify booking cannot be confirmed without logging in', async ({ page }) => {
      const paintingCleaning = new PaintingCleaningAction(page, expect);

      await paintingCleaning.openBathroomCleaningServices('pune');
      await paintingCleaning.addCleaningPackageWithoutLogin();
      await paintingCleaning.verifyBookingCannotConfirmWithoutLogin();
    });

    // PC_05 - BDD TEST CASE
    test('PC_05 [BDD] - Verify service details, inclusions and FAQs are visible', async ({ page }) => {
      const paintingCleaning = new PaintingCleaningAction(page, expect);

      await test.step('Given the user is on the Painting & Cleaning Bathroom Cleaning page for Pune', async () => {
        await paintingCleaning.openBathroomCleaningServices('pune');
      });

      await test.step('When the user clicks View details on a cleaning service package', async () => {
        await paintingCleaning.openServiceDetailsModal();
      });

      await test.step('Then service details, inclusions, warranty, and FAQs are visible', async () => {
        await paintingCleaning.verifyServiceDetailsInclusionsAndFaqs();
      });
    });
  });
});
