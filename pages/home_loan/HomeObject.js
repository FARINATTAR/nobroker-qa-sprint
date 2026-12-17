// Page Object for NoBroker Home Page (Locators only)
class HomeObject {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    this.page = page;
    this.url = 'https://www.nobroker.in/';
    this.homeLoanLink = this.page.getByText('Home Loan', { exact: false }).first();
  }
}

module.exports = { HomeObject };
