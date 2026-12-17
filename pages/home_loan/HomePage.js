// Page Object for NoBroker Home Page (Page 1 in 3-page flow)
const { BasePage } = require('../BasePage');

class HomePage extends BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);
    this.url = 'https://www.nobroker.in/';
    // Locator using getByText for Home Loan navigation link
    this.homeLoanLink = this.page.getByText('Home Loan', { exact: false }).first();
  }

  /**
   * Open the NoBroker Home Page.
   */
  async openHomePage() {
    await this.navigateTo(this.url);
  }

  /**
   * Navigate to the Home Loan page from Home Page (or directly if menu is collapsed).
   */
  async goToHomeLoanPage() {
    if (await this.homeLoanLink.isVisible().catch(() => false)) {
      await this.clickElement(this.homeLoanLink);
      await this.page.waitForLoadState('domcontentloaded');
    } else {
      await this.navigateTo('https://www.nobroker.in/home-loan');
    }
  }
}

module.exports = { HomePage };
