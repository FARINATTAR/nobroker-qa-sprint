// Step Definitions for NoBroker Home Loan EMI Calculator Feature
const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('assert');
const path = require('path');
const { readExcelData } = require('../utils/excelReader');
const { readJsonData } = require('../utils/jsonReader');

// Shared Background steps (used across feature files)
Given('the user opens the NoBroker Home Loan page', async function () {
  await this.homeLoanPage.openHomeLoanPage();
});

Given('I open the NoBroker Home Loan page', async function () {
  await this.homeLoanPage.openHomeLoanPage();
});

Given('the user selects city {string} if the city popup appears', async function (cityName) {
  await this.homeLoanPage.selectCityIfPopupVisible(cityName);
});

Given('I select {string} if the city popup shows up', async function (cityName) {
  await this.homeLoanPage.selectCityIfPopupVisible(cityName);
});

// Shared EMI input step (also used by ts03)
When('the user enters Loan Amount {string}, Interest Rate {string}, and Tenure {string}', async function (loanAmount, interestRate, tenure) {
  await this.homeLoanPage.enterEmiDetails(loanAmount, interestRate, tenure);
});

// TC_HL_11: Default values check
When('I scroll down to the EMI Calculator', async function () {
  await this.homeLoanPage.scrollToEmiCalculator();
});

Then('I should see default values in Loan Amount, Interest Rate, and Tenure', async function () {
  const values = await this.homeLoanPage.getEmiInputValues();
  assert.ok(values.loanAmount.length > 0, 'Default Loan Amount should not be empty');
  assert.ok(values.interestRate.length > 0, 'Default Interest Rate should not be empty');
  assert.ok(values.tenure.length > 0, 'Default Tenure should not be empty');
});

// TC_HL_12 - TC_HL_14: Parametrized Scenario Outline
When('I type {string} in Loan Amount, {string} in Interest Rate, and {string} in Tenure', async function (loanAmount, interestRate, tenure) {
  await this.homeLoanPage.enterEmiDetails(loanAmount, interestRate, tenure);
});

Then('I should see the Monthly EMI section on the page', async function () {
  const isEmiVisible = await this.homeLoanPage.isVisible(this.homeLoanPage.monthlyEmiLabel);
  assert.strictEqual(isEmiVisible, true, 'Monthly EMI section should be visible');
});

// TC_HL_17 - TC_HL_19: Negative DataTable
When('I try typing these wrong values in Loan Amount:', async function (dataTable) {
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

Then('the Loan Amount box should not accept minus sign or letters', async function () {
  for (const result of this.invalidResults) {
    if (result.input.startsWith('-')) {
      assert.ok(!result.actual.includes('-'), `Negative sign should not be accepted, got: ${result.actual}`);
    }
    if (/^[a-zA-Z]+$/.test(result.input)) {
      assert.ok(!/[a-zA-Z]/.test(result.actual), `Alphabets should not be accepted, got: ${result.actual}`);
    }
  }
});

// TC_HL_20: Negative Blank field
When('I clear the Loan Amount box', async function () {
  await this.homeLoanPage.scrollToEmiCalculator();
  await this.homeLoanPage.fillInput(this.homeLoanPage.loanAmountInput, '');
  await this.page.waitForTimeout(400);
});

Then('the Loan Amount box should stay empty or reset back safely', async function () {
  const value = await this.homeLoanPage.getInputValue(this.homeLoanPage.loanAmountInput);
  // NoBroker either keeps it empty, sets '0', or resets safely back to default '30,00,000'
  assert.ok(
    value === '' || value === '0' || value === '30,00,000',
    `Expected empty, '0', or default '30,00,000' after clearing, got: ${value}`
  );
});

// TC_HL_15 - TC_HL_16: Data-Driven from Excel
When('I test EMI calculation using Excel sheet {string}', async function (sheetName) {
  const excelPath = path.join(__dirname, '..', 'data', 'testData.xlsx');
  const testRows = readExcelData(excelPath, sheetName);
  this.excelResults = [];

  for (const row of testRows) {
    await this.homeLoanPage.enterEmiDetails(row.LoanAmount, row.InterestRate, row.Tenure);
    const isEmiVisible = await this.homeLoanPage.isVisible(this.homeLoanPage.monthlyEmiLabel);
    this.excelResults.push(isEmiVisible);
  }
});

Then('I should see the Monthly EMI section for every Excel row', async function () {
  assert.ok(this.excelResults.length > 0, 'Excel rows should not be empty');
  for (const visible of this.excelResults) {
    assert.strictEqual(visible, true, 'Monthly EMI section should be visible for every Excel row');
  }
});

// Data-Driven from JSON
When('I test EMI calculation using JSON file {string}', async function (fileName) {
  const jsonPath = path.join(__dirname, '..', 'data', fileName);
  const testRows = readJsonData(jsonPath);
  this.jsonResults = [];

  for (const row of testRows) {
    await this.homeLoanPage.enterEmiDetails(row.loanAmount, row.interestRate, row.tenure);
    const isEmiVisible = await this.homeLoanPage.isVisible(this.homeLoanPage.monthlyEmiLabel);
    this.jsonResults.push(isEmiVisible);
  }
});

Then('I should see the Monthly EMI section for every JSON row', async function () {
  assert.ok(this.jsonResults.length > 0, 'JSON rows should not be empty');
  for (const visible of this.jsonResults) {
    assert.strictEqual(visible, true, 'Monthly EMI section should be visible for every JSON row');
  }
});
