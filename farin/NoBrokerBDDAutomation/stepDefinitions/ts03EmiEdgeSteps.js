// Step Definitions for TS_HomeLoan_03 (EMI Breakdown & Edge Cases)
const { When, Then } = require('@cucumber/cucumber');
const assert = require('assert');

// TC_01: Monthly EMI, Principal, and Interest labels visible
Then('Monthly EMI, Principal, and Interest labels should be visible', async function () {
  const isMonthlyEmiVisible = await this.homeLoanPage.isVisible(this.homeLoanPage.monthlyEmiLabel);
  const isPrincipalVisible = await this.homeLoanPage.isVisible(
    this.page.getByText('Principal', { exact: false }).first()
  );
  const isInterestVisible = await this.homeLoanPage.isVisible(
    this.page.getByText('Interest', { exact: false }).first()
  );

  assert.strictEqual(isMonthlyEmiVisible, true, 'Monthly EMI label should be visible');
  assert.strictEqual(isPrincipalVisible, true, 'Principal label should be visible');
  assert.strictEqual(isInterestVisible, true, 'Interest label should be visible');
});

// TC_02: Extreme values stability check
Then('the EMI Calculator should remain stable without crashing', async function () {
  const isLoanInputVisible = await this.homeLoanPage.isVisible(this.homeLoanPage.loanAmountInput);
  assert.strictEqual(isLoanInputVisible, true, 'EMI Calculator should remain visible and stable');
});

// TC_03: Special characters DataTable
When('the user enters special characters in Loan Amount:', async function (dataTable) {
  this.specialResults = [];
  const rows = dataTable.hashes();

  for (const row of rows) {
    await this.homeLoanPage.scrollToEmiCalculator();
    await this.homeLoanPage.fillInput(this.homeLoanPage.loanAmountInput, row.specialInput);
    await this.page.waitForTimeout(400);
    const actualValue = await this.homeLoanPage.getInputValue(this.homeLoanPage.loanAmountInput);
    this.specialResults.push(actualValue);
  }
});

Then('the Loan Amount field should not contain special characters', async function () {
  for (const val of this.specialResults) {
    assert.ok(!/[@#$%!]/.test(val), `Special characters should not be accepted, got: ${val}`);
  }
});
