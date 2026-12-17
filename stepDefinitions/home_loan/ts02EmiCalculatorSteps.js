// Step Definitions for NoBroker Home Loan EMI Calculator
const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('assert');
const path = require('path');
const { readExcelData } = require('../../utils/excelReader');
const { readJsonData } = require('../../utils/jsonReader');

// Helper to run EMI checks across Excel / JSON rows
async function runEmiRows(homeLoanAction, homeLoanObject, rows, getValues) {
  const results = [];
  for (const row of rows) {
    const { amount, rate, tenure } = getValues(row);
    await homeLoanAction.enterEmiDetails(amount, rate, tenure);
    results.push(await homeLoanAction.isVisible(homeLoanObject.monthlyEmiLabel));
  }
  return results;
}

// --- Shared Background Steps ---
Given('the user opens the NoBroker Home Loan page', async function () {
  await this.homeLoanAction.openHomeLoanPage();
});

Given('I open the NoBroker Home Loan page', async function () {
  await this.homeLoanAction.openHomeLoanPage();
});

Given('the user selects city {string} if the city popup appears', async function (cityName) {
  await this.homeLoanAction.selectCityIfPopupVisible(cityName);
});

Given('I select {string} if the city popup shows up', async function (cityName) {
  await this.homeLoanAction.selectCityIfPopupVisible(cityName);
});

When('the user enters Loan Amount {string}, Interest Rate {string}, and Tenure {string}', async function (amount, rate, tenure) {
  await this.homeLoanAction.enterEmiDetails(amount, rate, tenure);
});

// --- TC_HL_11: Default Values ---
When('I scroll down to the EMI Calculator', async function () {
  await this.homeLoanAction.scrollToEmiCalculator();
});

Then('I should see default values in Loan Amount, Interest Rate, and Tenure', async function () {
  const values = await this.homeLoanAction.getEmiInputValues();
  assert.ok(values.loanAmount.length > 0, 'Default Loan Amount should not be empty');
  assert.ok(values.interestRate.length > 0, 'Default Interest Rate should not be empty');
  assert.ok(values.tenure.length > 0, 'Default Tenure should not be empty');
});

// --- TC_HL_12 - TC_HL_14: Parametrized Valid Inputs ---
When('I type {string} in Loan Amount, {string} in Interest Rate, and {string} in Tenure', async function (amount, rate, tenure) {
  await this.homeLoanAction.enterEmiDetails(amount, rate, tenure);
});

Then('I should see the Monthly EMI section on the page', async function () {
  const visible = await this.homeLoanAction.isVisible(this.homeLoanObject.monthlyEmiLabel);
  assert.strictEqual(visible, true, 'Monthly EMI section should be visible');
});

// --- TC_HL_15 - TC_HL_16: Data-Driven (Excel & JSON) ---
When('I test EMI calculation using Excel file {string} and sheet {string}', async function (filePath, sheetName) {
  const rows = readExcelData(filePath, sheetName);
  this.excelResults = await runEmiRows(this.homeLoanAction, this.homeLoanObject, rows, (r) => ({
    amount: r.LoanAmount,
    rate: r.InterestRate,
    tenure: r.Tenure
  }));
});

Then('I should see the Monthly EMI section for every Excel row', async function () {
  assert.ok(this.excelResults.length > 0, 'Excel rows should not be empty');
  this.excelResults.forEach((visible) => assert.strictEqual(visible, true, 'Monthly EMI should be visible for Excel row'));
});

When('I test EMI calculation using JSON file {string}', async function (fileName) {
  const rows = readJsonData(path.join(__dirname, '..', '..', 'data', fileName));
  this.jsonResults = await runEmiRows(this.homeLoanAction, this.homeLoanObject, rows, (r) => ({
    amount: r.loanAmount,
    rate: r.interestRate,
    tenure: r.tenure
  }));
});

Then('I should see the Monthly EMI section for every JSON row', async function () {
  assert.ok(this.jsonResults.length > 0, 'JSON rows should not be empty');
  this.jsonResults.forEach((visible) => assert.strictEqual(visible, true, 'Monthly EMI should be visible for JSON row'));
});
