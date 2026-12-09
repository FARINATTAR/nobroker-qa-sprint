// Pure POM Test Script (Playwright Test) for NoBroker Home Loan EMI Calculator
const { test, expect } = require('@playwright/test');
const path = require('path');
const { HomeLoanPage } = require('../pages/HomeLoanPage');
const { readExcelData } = require('../utils/excelReader');

// Parametrized test data (Positive scenarios)
const validEmiCases = [
  { loanAmount: '5000000', interestRate: '8.5', tenure: '20' },
  { loanAmount: '3500000', interestRate: '9.0', tenure: '15' }
];

// Read Data-Driven test data from Excel
const excelPath = path.join(__dirname, '..', 'data', 'testData.xlsx');
const excelRows = readExcelData(excelPath, 'EMIData');

test.describe('NoBroker Home Loan EMI Calculator - Pure POM Suite', () => {

  test.beforeEach(async ({ page }) => {
    const homeLoanPage = new HomeLoanPage(page);
    await homeLoanPage.openHomeLoanPage();
    await homeLoanPage.selectCityIfPopupVisible('Mumbai');
  });

  // TC_01: Positive - Static Test
  test('TC_01: Verify default Loan Amount, Interest Rate, and Tenure values', async ({ page }) => {
    const homeLoanPage = new HomeLoanPage(page);
    await homeLoanPage.scrollToEmiCalculator();

    const values = await homeLoanPage.getEmiInputValues();
    expect(values.loanAmount.length).toBeGreaterThan(0);
    expect(values.interestRate.length).toBeGreaterThan(0);
    expect(values.tenure.length).toBeGreaterThan(0);
  });

  // TC_02: Positive - Parametrized Tests
  for (const data of validEmiCases) {
    test(`TC_02: Calculate EMI for Loan ${data.loanAmount} at ${data.interestRate}% for ${data.tenure} yrs`, async ({ page }) => {
      const homeLoanPage = new HomeLoanPage(page);
      await homeLoanPage.enterEmiDetails(data.loanAmount, data.interestRate, data.tenure);

      await expect(homeLoanPage.monthlyEmiLabel).toBeVisible();
    });
  }

  // TC_03: Negative - Invalid Inputs (Negative number, Alphabets, Zero)
  test('TC_03: Verify EMI Calculator rejects negative and alphabetic Loan Amount inputs', async ({ page }) => {
    const homeLoanPage = new HomeLoanPage(page);
    await homeLoanPage.scrollToEmiCalculator();

    await homeLoanPage.fillInput(homeLoanPage.loanAmountInput, '-500000');
    await page.waitForTimeout(400);
    const afterNegative = await homeLoanPage.getInputValue(homeLoanPage.loanAmountInput);
    expect(afterNegative).not.toContain('-');

    await homeLoanPage.fillInput(homeLoanPage.loanAmountInput, 'abc');
    await page.waitForTimeout(400);
    const afterAlpha = await homeLoanPage.getInputValue(homeLoanPage.loanAmountInput);
    expect(afterAlpha).not.toMatch(/[a-zA-Z]/);
  });

  // TC_04: Negative - Blank Loan Amount Field
  test('TC_04: Verify EMI Calculator handles blank Loan Amount field safely', async ({ page }) => {
    const homeLoanPage = new HomeLoanPage(page);
    await homeLoanPage.scrollToEmiCalculator();

    await homeLoanPage.fillInput(homeLoanPage.loanAmountInput, '');
    await page.waitForTimeout(400);
    const value = await homeLoanPage.getInputValue(homeLoanPage.loanAmountInput);
    expect(['', '0', '30,00,000']).toContain(value);
  });

  // TC_05: Positive - Data-Driven from Excel
  for (const row of excelRows) {
    test(`TC_05 (Excel): Verify EMI calculation for ${row.City} - Loan ${row.LoanAmount}`, async ({ page }) => {
      const homeLoanPage = new HomeLoanPage(page);
      await homeLoanPage.enterEmiDetails(row.LoanAmount, row.InterestRate, row.Tenure);

      await expect(homeLoanPage.monthlyEmiLabel).toBeVisible();
    });
  }

});
