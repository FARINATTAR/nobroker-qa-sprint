// Page Actions for NoBroker Home Page
const { BasePage } = require('../BasePage');
const { HomeObject } = require('./HomeObject');

class HomeAction extends BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    super(page);
    this.homeObject = new HomeObject(page);
  }

  /**
   * Open the NoBroker Home Page.
   */
  async openHomePage() {
    await this.navigateTo(this.homeObject.url);
  }

  /**
   * Navigate to the Home Loan page from Home Page (or directly if menu is collapsed).
   */
  async goToHomeLoanPage() {
    if (await this.homeObject.homeLoanLink.isVisible().catch(() => false)) {
      await this.clickElement(this.homeObject.homeLoanLink);
      await this.page.waitForLoadState('domcontentloaded');
    } else {
      await this.navigateTo('https://www.nobroker.in/home-loan');
    }
  }
}

module.exports = { HomeAction };
