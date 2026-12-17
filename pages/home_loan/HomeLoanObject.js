// Page Object for NoBroker Home Loan & EMI Calculator Page (Locators only)
class HomeLoanObject {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    this.page = page;
    this.url = 'https://www.nobroker.in/home-loan';

    // City selection popup locators
    this.modalRoot = this.page.locator('#modal-root');
    this.citySearchInput = this.page.getByPlaceholder('Enter your city name');
    this.citySubmitButton = this.page.getByRole('button', { name: 'Submit' });

    // EMI Calculator locators
    this.emiCalculatorTab = this.page.getByRole('button', { name: 'EMI Calculator' });
    this.loanAmountInput = this.page.locator('#emi-field-0');
    this.interestRateInput = this.page.locator("xpath=//input[@id='emi-field-1']");
    this.tenureInput = this.page.locator("input[id='emi-field-2']");
    this.emiSectionHeading = this.page.getByText('EMI calculator', { exact: false }).first();
    this.monthlyEmiLabel = this.page.getByText('Monthly EMI', { exact: false }).first();
    this.applyFreeEmiButton = this.page.locator('.nb__1Ypcv');
    this.emiSectionContainer = this.loanAmountInput.locator('xpath=ancestor::div[4]');
  }

  cityOption(cityName) {
    return this.modalRoot.getByText(cityName, { exact: false }).first();
  }

  modalSubmitButton() {
    return this.modalRoot.getByRole('button', { name: 'Submit' });
  }
}

module.exports = { HomeLoanObject };
