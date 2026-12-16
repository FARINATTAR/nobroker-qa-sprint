const { BaseClass } = require('../BaseClass/BaseClassLibrary.spec');
const { ReferAndEarnObject } = require('../PageObject/ReferAndEarnObject.spec');

class ReferAndEarnAction extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Expect} expect
   */
  constructor(page, expect) {
    super(page, expect);
    this.referAndEarnObj = new ReferAndEarnObject(page);
  }

  /**
   * Updates the active page reference when a tile opens in a new browser tab.
   */
  switchActivePage(activePage) {
    this.page = activePage;
    this.referAndEarnObj = new ReferAndEarnObject(activePage);
  }

  /**
   * Opens the NoBroker home page.
   */
  async openNoBrokerHomePage(url = 'https://www.nobroker.in/') {
    await this.launchbrowserandgotourl(url);
  }

  /**
   * Opens Refer & Earn (Click & Earn) directly by URL.
   */
  async openReferAndEarnDirectly(url = 'https://www.nobroker.in/refer-and-earn') {
    await this.launchbrowserandgotourl(url);
    await this.expect(this.referAndEarnObj.referOwnerDetailsButton).toBeVisible({ timeout: 20000 });
    await this.page.waitForLoadState('load').catch(() => {});
    await this.humanPause(800, 1200);
  }

  /**
   * Clicks the Click & Earn / Refer & Earn tile from the home page and switches to the active tab.
   */
  async navigateToReferAndEarnFromHome() {
    const tile = this.referAndEarnObj.referAndEarnHomeTile;
    await tile.waitFor({ state: 'visible', timeout: 15000 });
    await tile.scrollIntoViewIfNeeded();
    await tile.hover();
    await this.humanPause(200, 400);

    const [popupPage] = await Promise.all([
      this.page.waitForEvent('popup', { timeout: 5000 }).catch(() => null),
      tile.click(),
    ]);

    const targetPage = popupPage || this.page;
    await targetPage.waitForLoadState('domcontentloaded');
    this.switchActivePage(targetPage);
    await this.humanPause(800, 1400);
  }

  /**
   * Verifies the Refer & Earn page is accessible as a guest without logging in.
   */
  async verifyReferAndEarnAccessibleWithoutLogin() {
    await this.expect(this.page).toHaveURL(/nobroker\.in\/refer-and-earn/i);
    await this.expect(this.referAndEarnObj.referOwnerDetailsButton).toBeVisible({ timeout: 15000 });
    await this.expect(this.referAndEarnObj.logInLink).toBeVisible({ timeout: 15000 });
  }

  /**
   * Clicks the Refer CTA button (Enter Owner Details) and verifies the login popup opens.
   */
  async clickReferNowAndVerifyLoginPopup() {
    const loginPopupAlreadyOpen =
      (await this.referAndEarnObj.loginPopupHeading.isVisible()) ||
      (await this.referAndEarnObj.mobileNumberInput.isVisible());

    if (!loginPopupAlreadyOpen) {
      await this.humanClick(this.referAndEarnObj.referOwnerDetailsButton);
    }
    await this.expect(this.referAndEarnObj.loginPopupHeading).toBeVisible({ timeout: 15000 });
    await this.expect(this.referAndEarnObj.mobileNumberInput).toBeVisible({ timeout: 10000 });
  }

  /**
   * Expands and collapses an FAQ question and verifies its answer toggles visibility.
   */
  async verifyFaqExpandAndCollapse(faqIndex = 0) {
    const question = this.referAndEarnObj.faqQuestionByIndex(faqIndex);
    const answer = this.referAndEarnObj.faqAnswerByIndex(faqIndex);

    await question.scrollIntoViewIfNeeded();
    await this.expect(answer).toBeHidden({ timeout: 10000 });

    // Expand FAQ
    await this.humanClick(question);
    await this.expect(answer).toBeVisible({ timeout: 10000 });

    // Collapse FAQ
    await this.humanClick(question);
    await this.expect(answer).toBeHidden({ timeout: 10000 });
  }

  /**
   * Enters an invalid mobile number in the login popup, clicks Continue, and verifies rejection.
   */
  async enterInvalidMobileAndVerifyRejection(invalidNumber) {
    await this.humanType(this.referAndEarnObj.mobileNumberInput, invalidNumber, 65);
    await this.humanClick(this.referAndEarnObj.continueLoginButton);
    await this.expect(this.referAndEarnObj.invalidPhoneError).toBeVisible({ timeout: 10000 });
    await this.expect(this.referAndEarnObj.loginPopupHeading).toBeVisible({ timeout: 10000 });
  }
}

module.exports = { ReferAndEarnAction };
