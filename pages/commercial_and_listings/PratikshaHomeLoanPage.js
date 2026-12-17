const config = require('../../utils/pratikshaConfig');
const PageAction = require('./PratikshaPageAction');

class HomeLoanPage extends PageAction {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.citySearchInput = page.getByPlaceholder('Enter your city name');
    this.pageHeading = page.locator('h1').first();
    this.eligibilitySection = page.locator('#eligibility_calculator_section');
    this.criteriaHeading = page.locator('h2', { hasText: /Home Loan Eligibility Calculation/i }).first();

    // Eligibility Calculator fields
    this.loanNeededInput = page.locator('#eligibility-field-0');
    this.monthlyIncomeInput = page.locator('#eligibility-field-1');
    this.otherEmisInput = page.locator('#eligibility-field-2');
    this.interestRateInput = page.locator('#eligibility-field-3');
    this.tenureInput = page.locator('#eligibility-field-4');

    // "Check Your Eligibility Instantly" lead form
    this.sideForm = page.locator('#form_div_side_form');
    this.sideFormNameInput = this.sideForm.locator('input[type="text"]').first();
    this.sideFormMobileInput = this.sideForm.locator('input[type="number"]').first();
    this.checkEligibilityButton = this.sideForm.locator('button.nb__1xxqN').first();
    this.loginPhoneInput = page.locator('#signUp-phoneNumber');
  }

  async dismissCityModal(cityName = 'Bangalore') {
    if (await this.citySearchInput.isVisible({ timeout: 4000 }).catch(() => false)) {
      const cityOption = this.page
        .locator('#modal-root')
        .getByText(cityName, { exact: true })
        .first();
      if (await cityOption.isVisible().catch(() => false)) {
        await this.click(cityOption);
        await this.citySearchInput.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      }
    }
  }

  async openEligibilityCalculator(cityName = 'Bangalore') {
    await this.navigate(config.routes.homeLoanEligibility);
    await this.monthlyIncomeInput.waitFor({
      state: 'visible',
      timeout: config.timeouts.navigation,
    });
    await this.page.waitForLoadState('load').catch(() => {});
    await this.dismissCityModal(cityName);
  }

  async getMaxEligibleLoanText() {
    const text = await this.eligibilitySection.innerText();
    const match = text.match(/MAXIMUM ELIGIBLE LOAN AMOUNT\s*\n\s*(₹\s*[\d,]+)/i);
    return match ? match[1].trim() : '';
  }

  async getMaxEligibleLoanAmount() {
    const formatted = await this.getMaxEligibleLoanText();
    const digits = formatted.replace(/[^\d]/g, '');
    return digits ? Number(digits) : 0;
  }

  async setCalculatorValues({ income, otherEmis, rate, tenure }) {
    await this.scrollTo(this.eligibilitySection);
    if (income !== undefined && income !== '') {
      await this.fillInput(this.monthlyIncomeInput, income);
    }
    if (otherEmis !== undefined && otherEmis !== '') {
      await this.fillInput(this.otherEmisInput, otherEmis);
    }
    if (rate !== undefined && rate !== '') {
      await this.fillInput(this.interestRateInput, rate);
    }
    if (tenure !== undefined && tenure !== '') {
      await this.fillInput(this.tenureInput, tenure);
    }
    await this.page.waitForTimeout(400);
  }

  async typeInterestRate(text) {
    await this.dismissCityModal();
    await this.scrollTo(this.eligibilitySection);
    await this.fillInput(this.interestRateInput, '');
    await this.typeSequentially(this.interestRateInput, text);
    await this.page.waitForTimeout(300);
  }

  async clickCheckEligibility() {
    await this.dismissCityModal();
    await this.scrollTo(this.checkEligibilityButton);
    await this.click(this.checkEligibilityButton);
    await this.page.waitForTimeout(600);
  }

  async getSideFormText() {
    return (await this.sideForm.innerText()).trim();
  }
}

module.exports = HomeLoanPage;
