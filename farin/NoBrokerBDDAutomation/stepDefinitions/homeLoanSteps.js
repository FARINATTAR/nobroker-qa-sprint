// Step Definitions for NoBroker Home Loan EMI Calculator Feature
const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('assert');
const path = require('path');
const { readExcelData } = require('../utils/excelReader');

// Background steps
Given('the user opens the NoBroker Home Loan page', async function () {
  await this.homeLoanPage.openHomeLoanPage();
});

Given('the user selects city {string} if the city popup appears', async function (cityName) {
  await this.homeLoanPage.selectCityIfPopupVisible(cityName);
});

// TC_01: Default values check
When('the user scrolls to the EMI Calculator section', async function () {
  await this.homeLoanPage.scrollToEmiCalculator();
});

Then('the default Loan Amount, Interest Rate, and Tenure should be displayed', async function () {
  const values = await this.homeLoanPage.getEmiInputValues();
  assert.ok(values.loanAmount.length > 0, 'Default Loan Amount should not be empty');
  assert.ok(values.interestRate.length > 0, 'Default Interest Rate should not be empty');
  assert.ok(values.tenure.length > 0, 'Default Tenure should not be empty');
});

// TC_02: Parametrized Scenario Outline
When('the user enters Loan Amount {string}, Interest Rate {string}, and Tenure {string}', async function (loanAmount, interestRate, tenure) {
  await this.homeLoanPage.enterEmiDetails(loanAmount, interestRate, tenure);
});

Then('the EMI Calculator should accept the values and display the Monthly EMI section', async function () {
  const isEmiVisible = await this.homeLoanPage.isVisible(this.homeLoanPage.monthlyEmiLabel);
  assert.strictEqual(isEmiVisible, true, 'Monthly EMI section should be visible');
});

// TC_03: Negative DataTable
When('the user tests the following invalid Loan Amount inputs:', async function (dataTable) {
  this.invalidResults = [];
  const rows = dataTable.hashes();

  for (const row of rows) {
    await this.homeLoanPage.scrollToEmiCalculator();
    await this.homeLoanPage.fillInput(this.homeLoanPage.loanAmountInput, row.inputValue);
    await this.page.waitForTimeout(400);
    const actualValue = await this.homeLoanPage.getInputValue(this.homeLoanPage.loanAmountInput);
    this.invalidResults.push({ input: row.inputValue, actual: actualValue });
  }
});

Then('the Loan Amount field should not accept negative or alphabetic values', async function () {
  for (const result of this.invalidResults) {
    if (result.input.startsWith('-')) {
      assert.ok(!result.actual.includes('-'), `Negative sign should not be accepted, got: ${result.actual}`);
    }
    if (/^[a-zA-Z]+$/.test(result.input)) {
      assert.ok(!/[a-zA-Z]/.test(result.actual), `Alphabets should not be accepted, got: ${result.actual}`);
    }
  }
});

// TC_04: Negative Blank field
When('the user clears the Loan Amount field', async function () {
  await this.homeLoanPage.scrollToEmiCalculator();
  await this.homeLoanPage.fillInput(this.homeLoanPage.loanAmountInput, '');
  await this.page.waitForTimeout(400);
});

Then('the Loan Amount field should be empty or reset safely', async function () {
  const value = await this.homeLoanPage.getInputValue(this.homeLoanPage.loanAmountInput);
  // NoBroker either keeps it empty, sets '0', or resets safely back to default '30,00,000'
  assert.ok(
    value === '' || value === '0' || value === '30,00,000',
    `Expected empty, '0', or default '30,00,000' after clearing, got: ${value}`
  );
});

// TC_05: Data-Driven from Excel
When('the user enters EMI details from Excel sheet {string}', async function (sheetName) {
  const excelPath = path.join(__dirname, '..', 'data', 'testData.xlsx');
  const testRows = readExcelData(excelPath, sheetName);
  this.excelResults = [];

  for (const row of testRows) {
    await this.homeLoanPage.enterEmiDetails(row.LoanAmount, row.InterestRate, row.Tenure);
    const isEmiVisible = await this.homeLoanPage.isVisible(this.homeLoanPage.monthlyEmiLabel);
    this.excelResults.push(isEmiVisible);
  }
});

Then('the EMI Calculator should display the Monthly EMI section for all Excel rows', async function () {
  assert.ok(this.excelResults.length > 0, 'Excel rows should not be empty');
  for (const visible of this.excelResults) {
    assert.strictEqual(visible, true, 'Monthly EMI section should be visible for every Excel row');
  }
});
