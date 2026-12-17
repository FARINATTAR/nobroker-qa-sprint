const config = require('../../utils/pratikshaConfig');
const PageAction = require('./PratikshaPageAction');

class CorporateOffersPage extends PageAction {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.discountHeading = page.locator('#form_Head');
    this.vipBenefitCard = page.locator('#step3Card');
    this.howItWorksHeading = page.locator('h3', { hasText: 'How it works?' });
    this.stepsContainer = page.locator('.hwItWrks_steps');
    this.stepCards = [
      page.locator('#step1Card'),
      page.locator('#step2Card'),
      page.locator('#step3Card'),
      page.locator('#step4Card'),
    ];
    this.corporateEmailLink = page
      .locator('a[href="mailto:corporaterequests@nobroker.in"]:visible')
      .first();
  }

  async open() {
    await this.navigate(config.routes.corporateOffers);
  }

  async scrollToHowItWorks() {
    await this.scrollTo(this.howItWorksHeading);
    await this.scrollTo(this.stepsContainer);
  }

  async getOnboardingSteps() {
    await this.scrollToHowItWorks();
    const steps = [];

    for (const card of this.stepCards) {
      await card.waitFor({ state: 'visible' });
      steps.push({
        title: await this.getText(card.locator('h4')),
        description: await this.getText(card.locator('p')),
      });
    }

    return steps;
  }

  async scrollThroughOffersPage() {
    await this.scrollTo(this.discountHeading);
    await this.scrollTo(this.stepsContainer);
    await this.scrollTo(this.corporateEmailLink);
  }
}

module.exports = CorporateOffersPage;
