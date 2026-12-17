// Page Actions for NoBroker Home Loan & EMI Calculator Page
const { BasePage } = require('../BasePage');
const { HomeLoanObject } = require('./HomeLoanObject');

class HomeLoanAction extends BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);
    this.homeLoanObject = new HomeLoanObject(page);
  }

  /**
   * Open Home Loan page directly.
   */
  async openHomeLoanPage() {
    await this.navigateTo(this.homeLoanObject.url);
    await this.page.waitForTimeout(1500);
  }

  /**
   * Select a city if the city selection popup appears.
   * @param {string} cityName
   */
  async selectCityIfPopupVisible(cityName = 'Mumbai') {
    const modalRoot = this.homeLoanObject.modalRoot;
    await this.homeLoanObject.citySearchInput.waitFor({ state: 'visible', timeout: 2500 }).catch(() => {});

    const hasSearchInput = await this.isVisible(this.homeLoanObject.citySearchInput);
    const hasModalContent = (await modalRoot.innerText().catch(() => '')).trim().length > 0;

    if (hasSearchInput || hasModalContent) {
      if (hasSearchInput) {
        await this.fillInput(this.homeLoanObject.citySearchInput, cityName);
        await this.page.waitForTimeout(800);
      }

      const cityOption = this.homeLoanObject.cityOption(cityName);
      if (await cityOption.isVisible().catch(() => false)) {
        await cityOption.click();
        await this.page.waitForTimeout(400);
      }

      const submitBtn = this.homeLoanObject.modalSubmitButton();
      if (await submitBtn.isVisible().catch(() => false)) {
        if (await submitBtn.isEnabled({ timeout: 2000 }).catch(() => false)) {
          await submitBtn.click();
          await this.page.waitForTimeout(800);
        }
      }

      // Ensure modal overlay does not remain blocking subsequent clicks
      const stillOpen = (await modalRoot.innerText().catch(() => '')).trim().length > 0;
      if (stillOpen) {
        await this.page.keyboard.press('Escape').catch(() => {});
        await this.page.waitForTimeout(400);
      }
    }
  }

  /**
   * Scroll to the EMI Calculator section.
   */
  async scrollToEmiCalculator() {
    await this.homeLoanObject.loanAmountInput.scrollIntoViewIfNeeded();
  }

  /**
   * Enter Loan Amount, Interest Rate, and Tenure in the EMI Calculator.
   * @param {string|number} loanAmount
   * @param {string|number} interestRate
   * @param {string|number} tenure
   */
  async enterEmiDetails(loanAmount, interestRate, tenure) {
    await this.scrollToEmiCalculator();
    await this.fillInput(this.homeLoanObject.loanAmountInput, loanAmount);
    await this.fillInput(this.homeLoanObject.interestRateInput, interestRate);
    await this.fillInput(this.homeLoanObject.tenureInput, tenure);
    await this.page.waitForTimeout(500);
  }

  /**
   * Get current values of all three EMI inputs.
   * @returns {Promise<{ loanAmount: string, interestRate: string, tenure: string }>}
   */
  async getEmiInputValues() {
    return {
      loanAmount: await this.getInputValue(this.homeLoanObject.loanAmountInput),
      interestRate: await this.getInputValue(this.homeLoanObject.interestRateInput),
      tenure: await this.getInputValue(this.homeLoanObject.tenureInput)
    };
  }

  /**
   * Read the visible text of the EMI Calculator section.
   * @returns {Promise<string>}
   */
  async getEmiSectionText() {
    return await this.homeLoanObject.emiSectionContainer.innerText().catch(() => '');
  }
}

module.exports = { HomeLoanAction };
