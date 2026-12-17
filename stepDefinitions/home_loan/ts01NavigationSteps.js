// Step Definitions for TS_HomeLoan_01 (Navigation, City Popup, Invalid URL)
const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('assert');

// TC_01: Navigate from Home Page to Home Loan Page
Given('the user opens the NoBroker Home Page', async function () {
  await this.homeAction.openHomePage();
});

When('the user navigates to the Home Loan section', async function () {
  await this.homeAction.goToHomeLoanPage();
});

Then('the user should be on the Home Loan page', async function () {
  await this.homeLoanAction.openHomeLoanPage();
  const currentUrl = this.page.url();
  assert.ok(
    currentUrl.includes('home-loan'),
    `Expected URL to include home-loan, got: ${currentUrl}`
  );
  await this.homeLoanAction.scrollToEmiCalculator();
  const isEmiVisible = await this.homeLoanAction.isVisible(this.homeLoanObject.loanAmountInput);
  assert.strictEqual(isEmiVisible, true, 'Home Loan EMI Calculator should be visible');
});

// TC_02: Parametrized City Selection (reuses city step from homeLoanSteps.js)
Then('the EMI Calculator section should be visible', async function () {
  await this.homeLoanAction.scrollToEmiCalculator();
  const isEmiVisible = await this.homeLoanAction.isVisible(this.homeLoanObject.loanAmountInput);
  assert.strictEqual(isEmiVisible, true, 'EMI Calculator input should be visible');
});

// TC_03: Negative Invalid URL
When('the user opens an invalid Home Loan URL', async function () {
  await this.homeLoanAction.navigateTo('https://www.nobroker.in/home-loan-invalid-page-xyz');
  await this.page.waitForTimeout(1000);
});

Then('the EMI Calculator should not be displayed on the invalid page', async function () {
  const isEmiVisible = await this.homeLoanAction.isVisible(this.homeLoanObject.loanAmountInput);
  assert.strictEqual(isEmiVisible, false, 'EMI Calculator should not appear on invalid URL');
});
