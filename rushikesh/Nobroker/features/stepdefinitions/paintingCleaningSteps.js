const { Given, When, Then } = require('@cucumber/cucumber');
const { readExcelValues } = require('../../utils/testDataReader');

const HOME_URL = 'https://www.nobroker.in/';
const PAINTING_CLEANING_URL = 'https://www.nobroker.in/home-services?nbFr=HOME-TILE-RENT';

function getExcelValue(world, columnName) {
  if (!world.excelTestData) {
    throw new Error('Read the Excel test data before requesting a column value');
  }

  return readExcelValues(
    world.excelTestData.sheetName,
    world.excelTestData.rowNumber,
    columnName
  );
}

Given('the user visits the NoBroker home page', async function () {
  await this.paintingCleaningAction.openNoBrokerHomePage(HOME_URL);
});

Given('the user opens the Painting & Cleaning landing page directly', async function () {
  await this.paintingCleaningAction.openPaintingAndCleaningPage(PAINTING_CLEANING_URL);
});

Given('the user opens Bathroom Cleaning services in {string} without logging in', async function (citySlug) {
  await this.paintingCleaningAction.openBathroomCleaningServices(citySlug);
});

When('the user opens the Painting & Cleaning service from the home page', async function () {
  await this.paintingCleaningAction.openPaintingAndCleaningFromHome();
});

When('the user chooses {string} from the city selection modal', async function (cityName) {
  await this.paintingCleaningAction.selectCityFromModal(cityName);
});

When('I select the Painting & Cleaning city from column {string}', async function (columnName) {
  await this.paintingCleaningAction.selectCityFromModal(getExcelValue(this, columnName));
});

When('the user adds the first cleaning package option without login', async function () {
  await this.paintingCleaningAction.addCleaningPackageWithoutLogin();
});

When('the user clicks View details on a cleaning package', async function () {
  await this.paintingCleaningAction.openServiceDetailsModal();
});

Then('the Painting & Cleaning page should open without requiring login', async function () {
  await this.paintingCleaningAction.verifyPaintingAndCleaningOpenWithoutLogin();
});

Then(
  'the Painting & Cleaning page should update to city {string} and display {string}',
  async function (citySlug, cityName) {
    await this.paintingCleaningAction.verifySelectedCity(citySlug, cityName);
  }
);

Then(
  'I verify the selected city from columns {string} and {string}',
  async function (citySlugColumn, cityNameColumn) {
    const values = readExcelValues(
      this.excelTestData.sheetName,
      this.excelTestData.rowNumber,
      [citySlugColumn, cityNameColumn]
    );
    await this.paintingCleaningAction.verifySelectedCity(
      values[citySlugColumn],
      values[cityNameColumn]
    );
  }
);

Then('the cleaning package cart flow should open without prior login', async function () {
  await this.paintingCleaningAction.verifyPackageAddedToCartFlow();
});

Then('confirming the booking without login should be blocked by the mobile login prompt', async function () {
  await this.paintingCleaningAction.verifyBookingCannotConfirmWithoutLogin();
});

Then('service details, inclusions, warranty, and FAQs should be visible', async function () {
  await this.paintingCleaningAction.verifyServiceDetailsInclusionsAndFaqs();
});
