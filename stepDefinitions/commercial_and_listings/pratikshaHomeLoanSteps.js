const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { readJson, readCsv, getRowByCaseId } = require('../../utils/pratikshaDataReader');

const hlData = readJson('data/homeLoanData.json');
const hlRows = readCsv('data/homeLoanData.csv');

Given('I open the Home Loan Eligibility Calculator page', async function () {
  await this.pratikshaHomeLoanPage.openEligibilityCalculator(hlData.staticPageCase.defaultCity);
});

When('I scroll to the eligibility calculator section', async function () {
  await this.pratikshaHomeLoanPage.scrollTo(this.pratikshaHomeLoanPage.eligibilitySection);
});

Then('the calculator inputs and eligibility section should be visible', async function () {
  const staticCfg = hlData.staticPageCase;
  await expect(this.page).toHaveURL(new RegExp(staticCfg.route, 'i'));
  await expect(this.pratikshaHomeLoanPage.pageHeading).toContainText(staticCfg.expectedHeading);
  await expect(this.pratikshaHomeLoanPage.eligibilitySection).toContainText(
    staticCfg.expectedCalculatorTitle
  );
  await expect(this.pratikshaHomeLoanPage.monthlyIncomeInput).toBeVisible();
  await expect(this.pratikshaHomeLoanPage.otherEmisInput).toBeVisible();
  await expect(this.pratikshaHomeLoanPage.interestRateInput).toBeVisible();
  await expect(this.pratikshaHomeLoanPage.tenureInput).toBeVisible();
  await expect(this.pratikshaHomeLoanPage.criteriaHeading).toBeVisible();
  expect(await this.pratikshaHomeLoanPage.getMaxEligibleLoanText()).toBe(staticCfg.expectedDefaultMaxLoan);
});

When('I keep Name and Mobile blank on the Check Eligibility form', async function () {
  await expect(this.pratikshaHomeLoanPage.sideFormNameInput).toHaveValue('');
  await expect(this.pratikshaHomeLoanPage.sideFormMobileInput).toHaveValue('');
});

When('I click Check Eligibility', async function () {
  await this.pratikshaHomeLoanPage.clickCheckEligibility();
});

Then('it should show name and mobile errors instead of opening login popup', async function () {
  const formCfg = hlData.blankCheckFormCase;
  const sideFormText = await this.pratikshaHomeLoanPage.getSideFormText();
  expect(this.page.url()).not.toContain(formCfg.signupHash);
  for (const errText of formCfg.expectedInlineErrors) {
    expect(sideFormText).toContain(errText);
  }
});

When('I enter the starting loan values for {string}', async function (datasetId) {
  const row = getRowByCaseId(hlRows, datasetId);
  await this.pratikshaHomeLoanPage.setCalculatorValues({
    income: row.initialIncome,
    tenure: row.initialTenure,
    rate: row.initialRate,
  });
  this.initialLoanAmount = await this.pratikshaHomeLoanPage.getMaxEligibleLoanAmount();
});

When('I update the loan values for {string}', async function (datasetId) {
  const row = getRowByCaseId(hlRows, datasetId);
  await this.pratikshaHomeLoanPage.setCalculatorValues({
    income: row.updatedIncome,
    tenure: row.updatedTenure,
    rate: row.updatedRate,
  });
  this.updatedLoanAmount = await this.pratikshaHomeLoanPage.getMaxEligibleLoanAmount();
});

Then('the eligible loan amount should increase for {string}', async function (datasetId) {
  const row = getRowByCaseId(hlRows, datasetId);
  expect(this.updatedLoanAmount).toBeGreaterThan(this.initialLoanAmount);
  if (row.expectedUpdatedAmount) {
    expect(this.updatedLoanAmount).toBe(Number(row.expectedUpdatedAmount));
  }
});

When('I enter monthly income {string}', async function (datasetId) {
  const row = getRowByCaseId(hlRows, datasetId);
  await this.pratikshaHomeLoanPage.setCalculatorValues({ income: row.initialIncome });
});

Then('eligible loan amount should become zero for {string}', async function (_datasetId) {
  expect(await this.pratikshaHomeLoanPage.getMaxEligibleLoanAmount()).toBe(0);
});

Then(
  'negative monthly income should be rejected or show an error for {string}',
  async function (_datasetId) {
    const inputVal = await this.pratikshaHomeLoanPage.getValue(this.pratikshaHomeLoanPage.monthlyIncomeInput);
    const sectionText = await this.pratikshaHomeLoanPage.eligibilitySection.innerText();
    const hasError = /invalid|negative|error|greater/i.test(sectionText);
    expect(inputVal.startsWith('-') && !hasError).toBe(false);
  }
);

When('I enter interest rate for {string}', async function (datasetId) {
  const row = getRowByCaseId(hlRows, datasetId);
  if (row.expectedOutcome === 'text_blocked') {
    await this.pratikshaHomeLoanPage.typeInterestRate(row.initialRate);
  } else {
    await this.pratikshaHomeLoanPage.setCalculatorValues({ rate: row.initialRate });
  }
});

Then('invalid interest rate {string} should be handled properly', async function (datasetId) {
  const row = getRowByCaseId(hlRows, datasetId);
  if (row.expectedOutcome === 'text_blocked') {
    await expect(this.pratikshaHomeLoanPage.interestRateInput).toHaveValue('');
  } else {
    expect(await this.pratikshaHomeLoanPage.getMaxEligibleLoanAmount()).toBe(0);
  }
});

Then(
  'an error should show when interest rate crosses limit for {string}',
  async function (_datasetId) {
    const rateVal = Number(await this.pratikshaHomeLoanPage.getValue(this.pratikshaHomeLoanPage.interestRateInput));
    const sectionText = await this.pratikshaHomeLoanPage.eligibilitySection.innerText();
    const hasValidationText = /exceed|cannot exceed|must be|valid interest|rate limit/i.test(
      sectionText
    );
    expect(rateVal > 20 && !hasValidationText).toBe(false);
  }
);
