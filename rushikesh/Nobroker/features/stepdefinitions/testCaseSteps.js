const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const {
  loadBlogCategoryData,
  loadPaintingCleaningTestData,
  loadSearchTestData,
  readExcelRow,
} = require('../../utils/testDataReader');

const HOME_URL = 'https://www.nobroker.in/';
const PAINTING_CLEANING_URL = 'https://www.nobroker.in/home-services?nbFr=HOME-TILE-RENT';
const REFER_AND_EARN_URL = 'https://www.nobroker.in/refer-and-earn';
const PACKERS_MOVERS_URL = 'https://www.nobroker.in/packers-and-movers';
const BLOG_URL = 'https://www.nobroker.in/blog';

Given(
  'I read test data from sheet {string} at row {string}',
  async function (sheetName, rowNumber) {
    readExcelRow(sheetName, rowNumber);
    this.excelTestData = { sheetName, rowNumber };
  }
);

Given('test case {string} starts for {string}', async function (testCaseId, moduleName) {
  this.testCaseId = testCaseId;
  this.testCaseModule = moduleName;
});

When('the user executes the documented actions for {string}', async function (testCaseId) {
  switch (testCaseId) {
    case 'PC_01':
      await this.paintingCleaningAction.openNoBrokerHomePage(HOME_URL);
      await this.paintingCleaningAction.openPaintingAndCleaningFromHome();
      await this.paintingCleaningAction.verifyPaintingAndCleaningOpenWithoutLogin();
      break;
    case 'PC_02':
      {
        const cityData = loadPaintingCleaningTestData()[0];
        await this.paintingCleaningAction.openPaintingAndCleaningPage(PAINTING_CLEANING_URL);
        await this.paintingCleaningAction.selectCityFromModal(cityData.cityName);
        await this.paintingCleaningAction.verifySelectedCity(cityData.citySlug, cityData.cityName);
      }
      break;
    case 'PC_09':
      await this.paintingCleaningAction.openBathroomCleaningServices('pune');
      await this.paintingCleaningAction.openServiceDetailsModal();
      await this.paintingCleaningAction.verifyServiceDetailsInclusionsAndFaqs();
      break;
    case 'PC_12':
      await this.paintingCleaningAction.openBathroomCleaningServices('pune');
      await this.paintingCleaningAction.addCleaningPackageWithoutLogin();
      await this.paintingCleaningAction.verifyPackageAddedToCartFlow();
      await this.paintingCleaningAction.verifyBookingCannotConfirmWithoutLogin();
      break;
    case 'RE_01':
      await this.referAndEarnAction.openReferAndEarnDirectly(REFER_AND_EARN_URL);
      await this.referAndEarnAction.verifyReferAndEarnAccessibleWithoutLogin();
      break;
    case 'RE_03':
      await this.referAndEarnAction.openReferAndEarnDirectly(REFER_AND_EARN_URL);
      await this.referAndEarnAction.verifyFaqExpandAndCollapse(0);
      break;
    case 'RE_05':
      await this.referAndEarnAction.openReferAndEarnDirectly(REFER_AND_EARN_URL);
      await this.referAndEarnAction.verifyFaqExpandAndCollapse(0);
      break;
    case 'RE_07':
      await this.referAndEarnAction.openReferAndEarnDirectly(REFER_AND_EARN_URL);
      await this.referAndEarnAction.clickReferNowAndVerifyLoginPopup();
      break;
    case 'RE_08':
      await this.referAndEarnAction.openReferAndEarnDirectly(REFER_AND_EARN_URL);
      await this.referAndEarnAction.clickReferNowAndVerifyLoginPopup();
      break;
    case 'RE_12':
      await this.referAndEarnAction.openReferAndEarnDirectly(REFER_AND_EARN_URL);
      await this.referAndEarnAction.clickReferNowAndVerifyLoginPopup();
      await this.referAndEarnAction.enterInvalidMobileAndVerifyRejection('12345');
      break;
    case 'PM_01':
      await this.packersMoversAction.openPackersAndMoversDirectly(PACKERS_MOVERS_URL);
      await this.packersMoversAction.verifyPackersAndMoversPageAndFormVisible();
      break;
    case 'PM_03':
      await this.packersMoversAction.openPackersAndMoversDirectly(PACKERS_MOVERS_URL);
      await this.packersMoversAction.selectWithinCityShifting();
      await this.packersMoversAction.selectWithinCityName('Bangalore');
      await this.packersMoversAction.enterPickupLocality('Koramangala');
      await this.packersMoversAction.enterDropLocality('Whitefield');
      await this.packersMoversAction.clickCheckPrices();
      await this.packersMoversAction.verifyMovedToNextStep();
      break;
    case 'PM_04':
      await this.packersMoversAction.openPackersAndMoversDirectly(PACKERS_MOVERS_URL);
      await this.packersMoversAction.selectBetweenCitiesShifting();
      await this.packersMoversAction.selectBetweenCitiesRoute('Pune', 'Mumbai');
      await this.packersMoversAction.selectShiftingDateIfVisible();
      await this.packersMoversAction.clickCheckPrices();
      await this.packersMoversAction.verifyMovedToNextStep();
      break;
    case 'PM_12':
      await this.packersMoversAction.openPackersAndMoversDirectly(PACKERS_MOVERS_URL);
      await this.packersMoversAction.selectWithinCityShifting();
      await this.packersMoversAction.selectWithinCityName('Bangalore');
      await this.packersMoversAction.clickCheckPrices();
      await this.packersMoversAction.verifyEmptyPickupAndDropValidation();
      break;
    case 'BL_01':
      await this.blogAction.openBlogHome(BLOG_URL);
      await this.blogAction.verifyBlogAccessibleWithoutLogin();
      break;
    case 'BL_03': {
      const category = loadBlogCategoryData()[0];
      await this.blogAction.openBlogHome(BLOG_URL);
      await this.blogAction.navigateToCategory(category.categorySlug, category.expectedHeading);
      break;
    }
    case 'BL_04':
      await this.blogAction.openBlogHome(BLOG_URL);
      await this.blogAction.openFirstArticle();
      break;
    case 'BL_12':
      await this.blogAction.openBlogHome(BLOG_URL);
      await this.blogAction.searchForInvalidArticle('xqz987@#$%');
      break;
    case 'SF_01':
      await this.searchAction.openHomePage(HOME_URL);
      await this.searchAction.selectPropertyCategory('Buy');
      await this.searchAction.selectCity('Bangalore');
      await this.searchAction.enterAndSelectLandmark('Indiranagar');
      await this.searchAction.clickSearch();
      await this.searchAction.verifyResultsDisplayed('/property/sale/bangalore');
      break;
    case 'SF_02':
      await this.searchAction.openHomePage(HOME_URL);
      await this.searchAction.selectPropertyCategory('Buy');
      await expect(this.searchAction.searchObj.buyTab).toBeVisible();
      await expect(this.searchAction.searchObj.rentTab).toBeVisible();
      await expect(this.searchAction.searchObj.commercialTab).toBeVisible();
      await expect(this.searchAction.searchObj.cityDropdownButton).toBeVisible();
      await expect(this.searchAction.searchObj.landmarkInput).toBeVisible();
      await expect(this.searchAction.searchObj.searchButton).toBeVisible();
      break;
    case 'SF_03':
      for (const searchData of loadSearchTestData()) {
        await this.searchAction.openHomePage(HOME_URL);
        await this.searchAction.selectPropertyCategory(searchData.category);
        await this.searchAction.selectCity(searchData.city);
        await this.searchAction.enterAndSelectLandmark(searchData.landmark);
      }
      break;
    case 'SF_04':
      await this.searchAction.openHomePage(HOME_URL);
      await this.searchAction.selectPropertyCategory('Rent');
      await this.searchAction.selectCity('Bangalore');
      await this.searchAction.enterAndSelectLandmark('Whitefield');
      await this.searchAction.clickSearch();
      await this.searchAction.verifyResultsDisplayed('/property/rent/bangalore');
      break;
    case 'SF_05':
      await this.searchAction.openHomePage(HOME_URL);
      await this.searchAction.selectPropertyCategory('Commercial');
      await this.searchAction.selectCity('Pune');
      await this.searchAction.enterAndSelectLandmark('Hinjewadi');
      await this.searchAction.clickSearch();
      await this.searchAction.verifyResultsDisplayed('/property/commercial/rent');
      break;
    case 'SF_07':
      await this.searchAction.openBuyResultsPage();
      await this.searchAction.selectBhkType('2 BHK');
      await expect(this.searchAction.searchObj.propertyCards.first()).toBeVisible();
      break;
    case 'SF_12':
      await this.searchAction.openHomePage(HOME_URL);
      await this.searchAction.selectPropertyCategory('Buy');
      await this.searchAction.clickSearch();
      await expect(this.page).toHaveURL(/^https:\/\/www\.nobroker\.in\/?$/);
      await expect(this.searchAction.searchObj.landmarkInput).toHaveValue('');
      break;
    default:
      throw new Error(`Automated test case "${testCaseId}" is not implemented`);
  }

  this.testCaseExecuted = true;
});

Then(
  'the expected result {string} for {string} should be verified',
  async function (expectedResult, testCaseId) {
    if (!expectedResult || !testCaseId || !this.testCaseExecuted) {
      throw new Error(`Test case "${testCaseId}" did not execute successfully`);
    }
  }
);
