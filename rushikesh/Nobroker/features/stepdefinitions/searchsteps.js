const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');


const BASE_URL = 'https://www.nobroker.in/';

Given('the user opens the NoBroker home page', async function () {
  await this.searchAction.openHomePage(BASE_URL);
});

When('the user selects the {string} property category', async function (category) {
  await this.searchAction.selectPropertyCategory(category);
});

When('the user selects city {string}', async function (city) {
  await this.searchAction.selectCity(city);
});

When('the user enters and selects landmark {string}', async function (landmark) {
  await this.searchAction.enterAndSelectLandmark(landmark);
});

When('the user selects BHK type {string}', async function (bhkType) {
  await this.searchAction.selectBhkType(bhkType);
});

When('the user deletes the selected landmark {string}', async function (landmarkName) {
  await this.searchAction.removeSelectedLandmark(landmarkName);
});

When('the user clicks the Search button', async function () {
  await this.searchAction.clickSearch();
});

When('the user applies the {string} furnishing filter', async function (furnishingType) {
  await this.searchAction.applyFurnishingFilter(furnishingType);
});

When('the user applies the {string} parking filter', async function (parkingType) {
  await this.searchAction.applyParkingFilter(parkingType);
});

When('the user sorts results by {string}', async function (sortLabel) {
  await this.searchAction.sortResultsBy(sortLabel);
});

Then('search results matching {string} should be displayed', async function (expectedUrlPart) {
  await this.searchAction.verifyResultsDisplayed(expectedUrlPart);
});

Then('filtered property listings should remain displayed', async function () {
  const count = await this.searchAction.searchObj.propertyCards.count();
  expect(count).toBeGreaterThan(0);
});

Then('the user should remain on the NoBroker home page', async function () {
  await expect(this.page).toHaveURL(/^https:\/\/www\.nobroker\.in\/?$/);
});

Then('the sort dropdown should display {string}', async function (sortLabel) {
  await expect(this.searchAction.searchObj.sortByContainer).toContainText(sortLabel);
});
