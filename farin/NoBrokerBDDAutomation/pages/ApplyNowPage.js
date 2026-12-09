// Page Object for NoBroker Home Loan Apply Now (Eligibility Check) Form
const { BasePage } = require('./BasePage');

class ApplyNowPage extends BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);

    // Locators using getByPlaceholder and getByRole
    this.fullNameInput = this.page.getByPlaceholder('Enter your full name');
    this.mobileInput = this.page.getByPlaceholder('10-digit mobile number');
    this.emailInput = this.page.getByPlaceholder('you@example.com');
    this.propertyYesButton = this.page.getByRole('button', { name: 'Yes, finalized' });
    this.applyNowButton = this.page.getByRole('button', { name: /Apply now/i }).first();
  }

  /**
   * Scroll to the Apply Now form and fill user details.
   * @param {string} name
   * @param {string} mobile
   * @param {string} email
   */
  async fillApplyNowForm(name, mobile, email) {
    await this.fillInput(this.fullNameInput, name);
    await this.fillInput(this.mobileInput, mobile);
    await this.fillInput(this.emailInput, email);
  }

  /**
   * Select property finalized status and click Apply Now.
   */
  async submitApplyNow() {
    if (await this.isVisible(this.propertyYesButton)) {
      await this.clickElement(this.propertyYesButton);
    }
    await this.clickElement(this.applyNowButton);
    await this.page.waitForTimeout(800);
  }
}

module.exports = { ApplyNowPage };
