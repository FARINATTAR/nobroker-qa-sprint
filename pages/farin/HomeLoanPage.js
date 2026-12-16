// Page Object for NoBroker Home Loan & EMI Calculator Page
const { BasePage } = require('../BasePage');

class HomeLoanPage extends BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);
    this.url = 'https://www.nobroker.in/home-loan';

    // 1. getByPlaceholder locator: City selection popup input
    this.citySearchInput = this.page.getByPlaceholder('Enter your city name');

    // 2. getByRole locator: City popup Submit button & EMI Calculator tab
    this.citySubmitButton = this.page.getByRole('button', { name: 'Submit' });
    this.emiCalculatorTab = this.page.getByRole('button', { name: 'EMI Calculator' });

    // 3. CSS #id locator: Loan Amount input box
    this.loanAmountInput = this.page.locator('#emi-field-0');

    // 4. XPath locator: Interest Rate input box
    this.interestRateInput = this.page.locator("xpath=//input[@id='emi-field-1']");

    // 5. CSS attribute locator: Loan Tenure input box
    this.tenureInput = this.page.locator("input[id='emi-field-2']");

    // 6. getByText locator: EMI Calculator section heading & Monthly EMI label
    this.emiSectionHeading = this.page.getByText('EMI calculator', { exact: false }).first();
    this.monthlyEmiLabel = this.page.getByText('Monthly EMI', { exact: false }).first();

    // 7. CSS class locator: Apply Free CTA button inside EMI section
    this.applyFreeEmiButton = this.page.locator('.nb__1Ypcv');
  }

  /**
   * Open Home Loan page directly.
   */
  async openHomeLoanPage() {
    await this.navigateTo(this.url);
    await this.page.waitForTimeout(1500);
  }

  /**
   * Select a city if the city selection popup appears.
   * @param {string} cityName
   */
  async selectCityIfPopupVisible(cityName = 'Mumbai') {
    const modalRoot = this.page.locator('#modal-root');
    await this.citySearchInput.waitFor({ state: 'visible', timeout: 2500 }).catch(() => {});

    const hasSearchInput = await this.isVisible(this.citySearchInput);
    const hasModalContent = (await modalRoot.innerText().catch(() => '')).trim().length > 0;

    if (hasSearchInput || hasModalContent) {
      if (hasSearchInput) {
        await this.fillInput(this.citySearchInput, cityName);
        await this.page.waitForTimeout(800);
      }

      const cityOption = modalRoot.getByText(cityName, { exact: false }).first();
      if (await cityOption.isVisible().catch(() => false)) {
        await cityOption.click();
        await this.page.waitForTimeout(400);
      }

      const submitBtn = modalRoot.getByRole('button', { name: 'Submit' });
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
    await this.loanAmountInput.scrollIntoViewIfNeeded();
  }

  /**
   * Enter Loan Amount, Interest Rate, and Tenure in the EMI Calculator.
   * @param {string|number} loanAmount
   * @param {string|number} interestRate
   * @param {string|number} tenure
   */
  async enterEmiDetails(loanAmount, interestRate, tenure) {
    await this.scrollToEmiCalculator();
    await this.fillInput(this.loanAmountInput, loanAmount);
    await this.fillInput(this.interestRateInput, interestRate);
    await this.fillInput(this.tenureInput, tenure);
    await this.page.waitForTimeout(500);
  }

  /**
   * Get current values of all three EMI inputs.
   * @returns {Promise<{ loanAmount: string, interestRate: string, tenure: string }>}
   */
  async getEmiInputValues() {
    return {
      loanAmount: await this.getInputValue(this.loanAmountInput),
      interestRate: await this.getInputValue(this.interestRateInput),
      tenure: await this.getInputValue(this.tenureInput)
    };
  }

  /**
   * Read the visible text of the EMI Calculator section.
   * @returns {Promise<string>}
   */
  async getEmiSectionText() {
    return await this.loanAmountInput.locator('xpath=ancestor::div[4]').innerText().catch(() => '');
  }
}

module.exports = { HomeLoanPage };
