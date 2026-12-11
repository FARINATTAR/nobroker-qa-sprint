const config = require('../../config/config');
const PageAction = require('../PageAction/PageAction');

class RentAgreementPage extends PageAction {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.cityPopupHeading = page.getByText('Select your property City', { exact: true });
    this.citySearchInput = page.getByPlaceholder('Type city name');
    this.startCreatingButton = page
      .locator('button')
      .filter({ hasText: /Start Creating Agreement/i })
      .first();
    this.loginPhoneInput = page.locator('#signUp-phoneNumber');
    this.faqQuestionHeaders = page
      .locator('div.flex.items-center.justify-between.cursor-pointer')
      .filter({ hasText: /\?/ });
  }

  async openMainPage() {
    await this.navigate(config.routes.rentalAgreement);
    await this.cityPopupHeading.waitFor({
      state: 'visible',
      timeout: config.timeouts.defaultAction,
    });
    await this.citySearchInput.waitFor({ state: 'visible', timeout: config.timeouts.defaultAction });
  }

  async openCityPage(route) {
    await this.navigate(route);
  }

  async selectCityFromPopup(cityName) {
    await this.cityPopupHeading.waitFor({
      state: 'visible',
      timeout: config.timeouts.defaultAction,
    });
    const cityUrlPattern = new RegExp(`/rental-agreement-in-${cityName.toLowerCase()}`, 'i');
    const cityTile = this.page
      .getByText(cityName, { exact: true })
      .filter({ visible: true })
      .first();
    await this.click(cityTile);

    const navigated = await this.page
      .waitForURL(cityUrlPattern, { timeout: 5000 })
      .then(() => true)
      .catch(() => false);

    if (!navigated && (await this.citySearchInput.isVisible().catch(() => false))) {
      await this.click(cityTile);
      await this.page.waitForURL(cityUrlPattern, { timeout: config.timeouts.navigation });
    }
    await this.page.waitForLoadState('load').catch(() => {});
  }

  async clickStartCreatingAgreement() {
    await this.click(this.startCreatingButton);
    const opened = await this.loginPhoneInput
      .waitFor({ state: 'visible', timeout: 4000 })
      .then(() => true)
      .catch(() => false);

    if (!opened) {
      await this.click(this.startCreatingButton);
      await this.loginPhoneInput.waitFor({
        state: 'visible',
        timeout: config.timeouts.defaultAction,
      });
    }
  }

  async getPageBodyText() {
    return (await this.page.locator('body').innerText()).trim();
  }

  async testFaqAccordionAndGetText() {
    const count = await this.faqQuestionHeaders.count();
    if (count < 2) {
      throw new Error(`Expected at least 2 FAQ items, found ${count}`);
    }

    const firstHeader = this.faqQuestionHeaders.nth(0);
    const secondHeader = this.faqQuestionHeaders.nth(1);

    await this.scrollTo(firstHeader);
    const firstBefore = (await firstHeader.locator('..').innerText()).trim();
    await this.click(firstHeader);
    await this.page.waitForTimeout(300);
    const firstAfter = (await firstHeader.locator('..').innerText()).trim();

    await this.click(secondHeader);
    await this.page.waitForTimeout(300);
    const secondAfter = (await secondHeader.locator('..').innerText()).trim();

    const allFaqTexts = [];
    for (let i = 0; i < count; i += 1) {
      const header = this.faqQuestionHeaders.nth(i);
      const text = (await header.locator('..').innerText()).trim();
      allFaqTexts.push(text);
    }

    return {
      firstExpanded: firstAfter.length >= firstBefore.length,
      secondExpandedText: secondAfter,
      combinedText: allFaqTexts.join('\n'),
    };
  }
}

module.exports = RentAgreementPage;
