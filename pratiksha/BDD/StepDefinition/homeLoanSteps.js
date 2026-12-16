const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { readJson, readCsv, getRowByCaseId } = require('../../utils/dataReader');

const hlData = readJson('test-data/homeLoanData.json');
const hlRows = readCsv('test-data/homeLoanData.csv');

Given('I open the Home Loan Eligibility Calculator page', async function () {
  await this.homeLoanPage.openEligibilityCalculator(hlData.staticPageCase.defaultCity);
});

When('I scroll to the eligibility calculator section', async function () {
  await this.homeLoanPage.scrollTo(this.homeLoanPage.eligibilitySection);
});

Then('the calculator inputs and eligibility section should be visible', async function () {
  const staticCfg = hlData.staticPageCase;
  await expect(this.page).toHaveURL(new RegExp(staticCfg.route, 'i'));
  await expect(this.homeLoanPage.pageHeading).toContainText(staticCfg.expectedHeading);
  await expect(this.homeLoanPage.eligibilitySection).toContainText(
    staticCfg.expectedCalculatorTitle
  );
  await expect(this.homeLoanPage.monthlyIncomeInput).toBeVisible();
  await expect(this.homeLoanPage.otherEmisInput).toBeVisible();
  await expect(this.homeLoanPage.interestRateInput).toBeVisible();
  await expect(this.homeLoanPage.tenureInput).toBeVisible();
  await expect(this.homeLoanPage.criteriaHeading).toBeVisible();
  expect(await this.homeLoanPage.getMaxEligibleLoanText()).toBe(staticCfg.expectedDefaultMaxLoan);
});

When('I keep Name and Mobile blank on the Check Eligibility form', async function () {
  await expect(this.homeLoanPage.sideFormNameInput).toHaveValue('');
  await expect(this.homeLoanPage.sideFormMobileInput).toHaveValue('');
});

When('I click Check Eligibility', async function () {
  await this.homeLoanPage.clickCheckEligibility();
});

Then('it should show name and mobile errors instead of opening login popup', async function () {
  const formCfg = hlData.blankCheckFormCase;
  const sideFormText = await this.homeLoanPage.getSideFormText();
  expect(this.page.url()).not.toContain(formCfg.signupHash);
  for (const errText of formCfg.expectedInlineErrors) {
    expect(sideFormText).toContain(errText);
  }
});

When('I enter the starting loan values for {string}', async function (datasetId) {
  const row = getRowByCaseId(hlRows, datasetId);
  await this.homeLoanPage.setCalculatorValues({
    income: row.initialIncome,
    tenure: row.initialTenure,
    rate: row.initialRate,
  });
  this.initialLoanAmount = await this.homeLoanPage.getMaxEligibleLoanAmount();
});

When('I update the loan values for {string}', async function (datasetId) {
  const row = getRowByCaseId(hlRows, datasetId);
  await this.homeLoanPage.setCalculatorValues({
    income: row.updatedIncome,
    tenure: row.updatedTenure,
    rate: row.updatedRate,
  });
  this.updatedLoanAmount = await this.homeLoanPage.getMaxEligibleLoanAmount();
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
  await this.homeLoanPage.setCalculatorValues({ income: row.initialIncome });
});

Then('eligible loan amount should become zero for {string}', async function (_datasetId) {
  expect(await this.homeLoanPage.getMaxEligibleLoanAmount()).toBe(0);
});

Then(
  'negative monthly income should be rejected or show an error for {string}',
  async function (_datasetId) {
    const inputVal = await this.homeLoanPage.getValue(this.homeLoanPage.monthlyIncomeInput);
    const sectionText = await this.homeLoanPage.eligibilitySection.innerText();
    const hasError = /invalid|negative|error|greater/i.test(sectionText);
    expect(inputVal.startsWith('-') && !hasError).toBe(false);
  }
);

When('I enter interest rate for {string}', async function (datasetId) {
  const row = getRowByCaseId(hlRows, datasetId);
  if (row.expectedOutcome === 'text_blocked') {
    await this.homeLoanPage.typeInterestRate(row.initialRate);
  } else {
    await this.homeLoanPage.setCalculatorValues({ rate: row.initialRate });
  }
});

Then('invalid interest rate {string} should be handled properly', async function (datasetId) {
  const row = getRowByCaseId(hlRows, datasetId);
  if (row.expectedOutcome === 'text_blocked') {
    await expect(this.homeLoanPage.interestRateInput).toHaveValue('');
  } else {
    expect(await this.homeLoanPage.getMaxEligibleLoanAmount()).toBe(0);
  }
});

Then(
  'an error should show when interest rate crosses limit for {string}',
  async function (_datasetId) {
    const rateVal = Number(await this.homeLoanPage.getValue(this.homeLoanPage.interestRateInput));
    const sectionText = await this.homeLoanPage.eligibilitySection.innerText();
    const hasValidationText = /exceed|cannot exceed|must be|valid interest|rate limit/i.test(
      sectionText
    );
    expect(rateVal > 20 && !hasValidationText).toBe(false);
  }
);
