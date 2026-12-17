// Step Definitions for TS_HomeLoan_04 (Apply Now Eligibility Form)
const { When, Then } = require('@cucumber/cucumber');
const assert = require('assert');
const { readExcelData } = require('../../utils/excelReader');

// TC_01: Fill Apply Now form from Excel
When('the user fills Apply Now form from Excel file {string} and sheet {string}', async function (filePath, sheetName) {
  const rows = readExcelData(filePath, sheetName);
  this.expectedApplyRow = rows[0];

  await this.applyNowAction.fillApplyNowForm(
    this.expectedApplyRow.FullName,
    this.expectedApplyRow.Mobile,
    this.expectedApplyRow.Email
  );
});

Then('the Apply Now form fields should contain the entered valid details', async function () {
  const nameVal = await this.applyNowAction.getInputValue(this.applyNowObject.fullNameInput);
  const mobileVal = await this.applyNowAction.getInputValue(this.applyNowObject.mobileInput);
  const emailVal = await this.applyNowAction.getInputValue(this.applyNowObject.emailInput);

  assert.strictEqual(nameVal, String(this.expectedApplyRow.FullName));
  assert.strictEqual(mobileVal, String(this.expectedApplyRow.Mobile));
  assert.strictEqual(emailVal, String(this.expectedApplyRow.Email));
});

// TC_02: Invalid details via DataTable
When('the user fills Apply Now form with invalid details and submits:', async function (dataTable) {
  const row = dataTable.hashes()[0];
  await this.applyNowAction.fillApplyNowForm(row.name, row.mobile, row.email);
  await this.applyNowAction.submitApplyNow();
});

// TC_03: Blank submit
When('the user clicks Apply Now without filling any fields', async function () {
  await this.applyNowAction.clickElement(this.applyNowObject.applyNowButton);
  await this.page.waitForTimeout(600);
});

// TC_02: Invalid mobile caution message
Then('the Apply Now form should show the invalid mobile caution message', async function () {
  const mobileError = this.page.getByText('Please enter a valid 10-digit mobile number', { exact: false }).first();
  assert.strictEqual(await this.applyNowAction.isVisible(mobileError), true, 'Invalid mobile caution message should be visible');
});

// TC_03: Validation caution messages for blank submission
Then('the Apply Now form should show validation caution messages', async function () {
  const nameError = this.page.getByText('Please enter your full name', { exact: false }).first();
  const mobileError = this.page.getByText('Please enter a valid 10-digit mobile number', { exact: false }).first();
  await nameError.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
  await mobileError.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
  assert.strictEqual(await this.applyNowAction.isVisible(nameError), true, 'Full name caution message should be visible');
  assert.strictEqual(await this.applyNowAction.isVisible(mobileError), true, 'Mobile number caution message should be visible');
});

Then('it should not submit and stay on Home Loan page', async function () {
  const currentUrl = this.page.url();
  assert.ok(currentUrl.includes('home-loan'), `Expected to remain on home-loan page, got: ${currentUrl}`);
  const isFormStillVisible = await this.applyNowAction.isVisible(this.applyNowObject.fullNameInput);
  assert.strictEqual(isFormStillVisible, true, 'Apply Now form should still be visible');
});

// Shared assertion for blocked invalid form submission
Then('the Apply Now form should not submit and stay on Home Loan page', async function () {
  const currentUrl = this.page.url();
  assert.ok(currentUrl.includes('home-loan'), `Expected to remain on home-loan page, got: ${currentUrl}`);
  const isFormStillVisible = await this.applyNowAction.isVisible(this.applyNowObject.fullNameInput);
  assert.strictEqual(isFormStillVisible, true, 'Apply Now form should still be visible');
});
