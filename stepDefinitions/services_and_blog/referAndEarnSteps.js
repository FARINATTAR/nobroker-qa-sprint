const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

const HOME_URL = 'https://www.nobroker.in/';
const REFER_AND_EARN_URL = 'https://www.nobroker.in/refer-and-earn';

Given('a guest user visits the NoBroker home page', async function () {
  await this.referAndEarnAction.openNoBrokerHomePage(HOME_URL);
});

Given('the user opens the Refer and Earn page directly', async function () {
  await this.referAndEarnAction.openReferAndEarnDirectly(REFER_AND_EARN_URL);
});

When('the user navigates to the Refer and Earn page from home', async function () {
  await this.referAndEarnAction.navigateToReferAndEarnFromHome();
});

When('the user clicks the Refer Owner Details button to open the login popup', async function () {
  await this.referAndEarnAction.clickReferNowAndVerifyLoginPopup();
});

When('the user expands and collapses FAQ item {int}', async function (faqIndex) {
  await this.referAndEarnAction.verifyFaqExpandAndCollapse(faqIndex);
});

When('the user expands and collapses FAQ item {int} and FAQ item {int}', async function (firstIndex, secondIndex) {
  await this.referAndEarnAction.verifyFaqExpandAndCollapse(firstIndex);
  await this.referAndEarnAction.verifyFaqExpandAndCollapse(secondIndex);
});

When('enters an invalid mobile number {string} and clicks Continue', async function (invalidMobile) {
  await this.referAndEarnAction.enterInvalidMobileAndVerifyRejection(invalidMobile);
});

Then('the Refer and Earn page should open without requiring login', async function () {
  await this.referAndEarnAction.verifyReferAndEarnAccessibleWithoutLogin();
});

Then('the Refer and Earn login popup should be visible', async function () {
  await expect(this.referAndEarnAction.referAndEarnObj.loginPopupHeading).toBeVisible({ timeout: 10000 });
  await expect(this.referAndEarnAction.referAndEarnObj.mobileNumberInput).toBeVisible({ timeout: 10000 });
});

Then('the FAQ answer for item {int} should toggle and collapse cleanly', async function (faqIndex) {
  await expect(this.referAndEarnAction.referAndEarnObj.faqAnswerByIndex(faqIndex)).toBeHidden({ timeout: 10000 });
});

Then('the FAQ answers should toggle between expanded and collapsed states', async function () {
  await expect(this.referAndEarnAction.referAndEarnObj.faqAnswerByIndex(0)).toBeHidden({ timeout: 10000 });
  await expect(this.referAndEarnAction.referAndEarnObj.faqAnswerByIndex(1)).toBeHidden({ timeout: 10000 });
});

Then('the invalid phone error message should be displayed and login popup should remain open', async function () {
  await expect(this.referAndEarnAction.referAndEarnObj.invalidPhoneError).toBeVisible({ timeout: 10000 });
  await expect(this.referAndEarnAction.referAndEarnObj.loginPopupHeading).toBeVisible({ timeout: 10000 });
});

Then('guest user should see Refer and Earn actions and interactive FAQs', async function () {
  await this.referAndEarnAction.verifyReferAndEarnAccessibleWithoutLogin();
  await this.referAndEarnAction.verifyFaqExpandAndCollapse(0);
});
