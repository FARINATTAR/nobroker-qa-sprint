const { Given, When, Then } = require('@cucumber/cucumber');

const HOME_URL = 'https://www.nobroker.in/';
const PACKERS_MOVERS_URL = 'https://www.nobroker.in/packers-and-movers';

Given('the user opens the NoBroker home page as a guest', async function () {
  await this.packersMoversAction.openNoBrokerHomePage(HOME_URL);
  await this.packersMoversAction.verifyUserNotLoggedIn();
});

Given('the user opens the Packers and Movers page directly', async function () {
  await this.packersMoversAction.openPackersAndMoversDirectly(PACKERS_MOVERS_URL);
});

When('the user navigates to Packers and Movers from the menu', async function () {
  await this.packersMoversAction.navigateToPackersAndMoversViaMenu();
});

When(
  'the user selects Within City shifting in {string} from {string} to {string}',
  async function (cityName, pickupLocality, dropLocality) {
    await this.packersMoversAction.selectWithinCityShifting();
    await this.packersMoversAction.selectWithinCityName(cityName);
    await this.packersMoversAction.enterPickupLocality(pickupLocality);
    await this.packersMoversAction.enterDropLocality(dropLocality);
  }
);

When('the user selects Within City shifting in {string}', async function (cityName) {
  await this.packersMoversAction.selectWithinCityShifting();
  await this.packersMoversAction.selectWithinCityName(cityName);
});

When('the user selects Between Cities shifting from {string} to {string}', async function (fromCity, toCity) {
  await this.packersMoversAction.selectBetweenCitiesShifting();
  await this.packersMoversAction.selectBetweenCitiesRoute(fromCity, toCity);
});

When('the user selects a shifting date if one is available', async function () {
  await this.packersMoversAction.selectShiftingDateIfVisible();
});

When('the user checks shifting prices', async function () {
  await this.packersMoversAction.clickCheckPrices();
});

Then('the Packers and Movers page and shifting form should be visible', async function () {
  await this.packersMoversAction.verifyPackersAndMoversPageAndFormVisible();
});

Then('the next booking step should be displayed', async function () {
  await this.packersMoversAction.verifyMovedToNextStep();
});

Then('validation errors for pickup and drop locations should be displayed', async function () {
  await this.packersMoversAction.verifyEmptyPickupAndDropValidation();
});
