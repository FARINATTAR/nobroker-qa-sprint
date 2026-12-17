// Page Actions for NoBroker Home Loan Apply Now (Eligibility Check) Form
const { BasePage } = require('../BasePage');
const { ApplyNowObject } = require('./ApplyNowObject');

class ApplyNowAction extends BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);
    this.applyNowObject = new ApplyNowObject(page);
  }

  /**
   * Scroll to the Apply Now form and fill user details.
   * @param {string} name
   * @param {string} mobile
   * @param {string} email
   */
  async fillApplyNowForm(name, mobile, email) {
    await this.applyNowObject.fullNameInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.clickElement(this.applyNowObject.fullNameInput);
    await this.fillInput(this.applyNowObject.fullNameInput, name);
    await this.page.waitForTimeout(150);
    await this.fillInput(this.applyNowObject.mobileInput, mobile);
    await this.page.waitForTimeout(150);
    await this.fillInput(this.applyNowObject.emailInput, email);
    await this.page.waitForTimeout(150);

    // Re-fill full name if initial React hydration cleared it during typing
    if ((await this.getInputValue(this.applyNowObject.fullNameInput)) !== String(name)) {
      await this.fillInput(this.applyNowObject.fullNameInput, name);
      await this.page.waitForTimeout(150);
    }
  }

  /**
   * Select property finalized status and click Apply Now.
   */
  async submitApplyNow() {
    if (await this.isVisible(this.applyNowObject.propertyYesButton)) {
      await this.clickElement(this.applyNowObject.propertyYesButton);
    }
    await this.clickElement(this.applyNowObject.applyNowButton);
    await this.page.waitForTimeout(800);
  }
}

module.exports = { ApplyNowAction };
