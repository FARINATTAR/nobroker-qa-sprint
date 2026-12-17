// Page Object for NoBroker Home Loan Apply Now Form (Locators only)
class ApplyNowObject {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    this.page = page;
    this.fullNameInput = this.page.getByPlaceholder('Enter your full name');
    this.mobileInput = this.page.getByPlaceholder('10-digit mobile number');
    this.emailInput = this.page.getByPlaceholder('you@example.com');
    this.propertyYesButton = this.page.getByRole('button', { name: 'Yes, finalized' });
    this.applyNowButton = this.page.getByRole('button', { name: /Apply now/i }).first();
  }
}

module.exports = { ApplyNowObject };
