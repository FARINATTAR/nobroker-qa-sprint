// Step Definitions for TS_HomeLoan_05 (Banking Partners, FAQs, Page Refresh & Logo Link)
const { When, Then } = require('@cucumber/cucumber');
const assert = require('assert');

// TC_01: Banking Partners Show more / Show fewer
When('the user clicks Show more banks button', async function () {
  const showMoreBtn = this.page.getByRole('button', { name: /Show .* more banks/i });
  await this.homeLoanAction.clickElement(showMoreBtn);
  await this.page.waitForTimeout(500);
});

Then('Show fewer banks button should be visible', async function () {
  const showFewerBtn = this.page.getByRole('button', { name: /Show fewer banks/i });
  const isVisible = await this.homeLoanAction.isVisible(showFewerBtn);
  assert.strictEqual(isVisible, true, 'Show fewer banks button should be visible after expanding');
});

When('the user clicks Show fewer banks button', async function () {
  const showFewerBtn = this.page.getByRole('button', { name: /Show fewer banks/i });
  await this.homeLoanAction.clickElement(showFewerBtn);
  await this.page.waitForTimeout(500);
});

Then('Show more banks button should be visible again', async function () {
  const showMoreBtn = this.page.getByRole('button', { name: /Show .* more banks/i });
  const isVisible = await this.homeLoanAction.isVisible(showMoreBtn);
  assert.strictEqual(isVisible, true, 'Show more banks button should be visible again after collapsing');
});

// TC_02: FAQ / Guide Section visibility
When('the user scrolls to the FAQ section', async function () {
  const faqHeading = this.page.getByText('How to Get a Lower Home Loan Interest Rate', { exact: false }).first();
  await faqHeading.scrollIntoViewIfNeeded();
  await this.page.waitForTimeout(400);
});

Then('the FAQ section should be visible on the page', async function () {
  const faqHeading = this.page.getByText('How to Get a Lower Home Loan Interest Rate', { exact: false }).first();
  const isVisible = await this.homeLoanAction.isVisible(faqHeading);
  assert.strictEqual(isVisible, true, 'FAQ / Guide section should be visible');
});

// TC_03: Page Refresh & NoBroker Logo Click
When('the user refreshes the Home Loan page', async function () {
  await this.page.evaluate(() => window.location.reload());
  await this.page.waitForLoadState('domcontentloaded');
  await this.page.waitForTimeout(1000);
});

When('the user clicks the NoBroker logo', async function () {
  const logo = this.page.getByRole('img', { name: 'NoBroker' }).first();
  await this.homeLoanAction.clickElement(logo);
  await this.page.waitForLoadState('domcontentloaded');
  await this.page.waitForTimeout(1000);
});

Then('the user should be navigated to the NoBroker Home Page', async function () {
  const currentUrl = this.page.url();
  assert.ok(currentUrl.includes('nobroker.in'), `Expected URL to be on nobroker.in, got: ${currentUrl}`);
});
