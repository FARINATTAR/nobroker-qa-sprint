// Step Definitions for TS_HomeLoan_03 (EMI Breakdown & Edge Cases)
const { When, Then } = require('@cucumber/cucumber');
const assert = require('assert');

// TC_01: Monthly EMI, Principal, and Interest labels visible
Then('Monthly EMI, Principal, and Interest labels should be visible', async function () {
  const isMonthlyEmiVisible = await this.homeLoanAction.isVisible(this.homeLoanObject.monthlyEmiLabel);
  const isPrincipalVisible = await this.homeLoanAction.isVisible(
    this.page.getByText('Principal', { exact: false }).first()
  );
  const isInterestVisible = await this.homeLoanAction.isVisible(
    this.page.getByText('Interest', { exact: false }).first()
  );

  assert.strictEqual(isMonthlyEmiVisible, true, 'Monthly EMI label should be visible');
  assert.strictEqual(isPrincipalVisible, true, 'Principal label should be visible');
  assert.strictEqual(isInterestVisible, true, 'Interest label should be visible');
});
