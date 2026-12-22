const { Given, Then, When } = require('@cucumber/cucumber');
const { readCombinedCaseData } = require('../../utils/mehakDataHelper.js');

async function enterAndRememberListing(world, listingData) {
  await world.postPropertyAction.fillListingDetails(listingData);
  world.postPropertyData = listingData;
}

Given('I open the NoBroker Post Property page', async function () {
  await this.postPropertyAction.open();
});

When('I enter static post property details', async function () {
  await enterAndRememberListing(this, {
    name: 'Mahek Owner',  
    email: 'mahek.owner@example.com',
    phone: '9876543210',
    city: 'Bangalore',
    propertyType: 'Residential',
    adType: 'Rent',
  });
});

When(
  'I enter post property details from Excel file {string} sheet {string} and JSON file {string} for {string}',
  async function (excelPath, sheetName, jsonPath, testCaseId) {
    const listingData = readCombinedCaseData(excelPath, sheetName, jsonPath, testCaseId);
    await enterAndRememberListing(this, listingData);
  }
);

When(
  'I enter post property details {string}, {string}, {string}, {string}, {string}, {string}',
  async function (name, email, phone, city, propertyType, adType) {
    await enterAndRememberListing(this, {
      name,
      email,
      phone,
      city,
      propertyType,
      adType,
    });
  }
);

When('I enter post property details from DataTable:', async function (dataTable) {
  const [listingData] = dataTable.hashes();
  await enterAndRememberListing(this, listingData);
});

When('I enter dynamically generated post property details', async function () {
  const uniqueSuffix = String(Math.floor(10000000 + Math.random() * 90000000));
  await enterAndRememberListing(this, {
    name: `Owner ${uniqueSuffix}`,
    email: `owner.${uniqueSuffix}@example.com`,
    phone: `98${uniqueSuffix}`,
    city: 'Mumbai',
    propertyType: 'Commercial',
    adType: 'Rent',
  });
});

Then('the post property form should contain those details', async function () {
  await this.postPropertyAction.expectListingValues(this.postPropertyData);
});

When('I submit the post property form with all fields blank', async function () {
  await this.postPropertyAction.submitBlankForm();
});

Then(
  'the post property form should remain on the page and show mandatory validation errors',
  async function () {
    await this.postPropertyAction.expectMandatoryValidationErrors();
  }
);
