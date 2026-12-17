const config = require('../../utils/pratikshaConfig');
const PageAction = require('./PratikshaPageAction');

class CommercialPage extends PageAction {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.planCards = page.locator('div.rounded-20').filter({
      has: page.locator('button', { hasText: /^Subscribe$/i }),
    });
    this.benefitsGrid = page
      .locator('div.grid.grid-cols-3')
      .filter({ hasText: /Plan Validity/i })
      .first();
    this.benefitItems = this.benefitsGrid.locator('> div');

    // Login / Sign up modal locators triggered from Subscribe
    this.loginPhoneInput = page.locator('#signUp-phoneNumber');
    this.loginContinueButton = page.locator('#signUpSubmit');
    this.loginPhoneError = page.locator('.login-signup-form__phone-number-error');
  }

  getPlanCard(planName) {
    return this.planCards
      .filter({
        has: this.page.locator('span', { hasText: new RegExp(`^${planName}$`, 'i') }),
      })
      .first();
  }

  getSubscribeButton(planName) {
    return this.getPlanCard(planName).locator('button', { hasText: /^Subscribe$/i }).first();
  }

  async openTenantPlans() {
    await this.navigate(config.routes.commercialTenantPlans);
    await this.planCards.first().waitFor({
      state: 'visible',
      timeout: config.timeouts.navigation,
    });
    await this.page.waitForLoadState('load').catch(() => {});
  }

  async openOwnerPlans() {
    await this.navigate(config.routes.commercialOwnerPlans);
    await this.planCards.first().waitFor({
      state: 'visible',
      timeout: config.timeouts.navigation,
    });
    await this.page.waitForLoadState('load').catch(() => {});
  }

  async openPlansByRoute(route) {
    await this.navigate(route);
    await this.planCards.first().waitFor({
      state: 'visible',
      timeout: config.timeouts.navigation,
    });
    await this.page.waitForLoadState('load').catch(() => {});
  }

  async selectPlan(planName) {
    const card = this.getPlanCard(planName);
    await this.scrollTo(card);
    await this.click(card);
    await this.page.waitForTimeout(400);
  }

  async clickSubscribeForPlan(planName) {
    const btn = this.getSubscribeButton(planName);
    await this.scrollTo(btn);
    await this.click(btn);
    await this.loginPhoneInput.waitFor({
      state: 'visible',
      timeout: config.timeouts.defaultAction,
    });
  }

  async submitLoginPhone(phoneValue) {
    const cleanValue = phoneValue === '<EMPTY>' ? '' : phoneValue;
    await this.fillInput(this.loginPhoneInput, cleanValue);
    await this.click(this.loginContinueButton);
    await this.loginPhoneError.waitFor({
      state: 'visible',
      timeout: config.timeouts.defaultAction,
    });
  }

  async getBenefitsSummary() {
    await this.benefitsGrid.waitFor({ state: 'visible', timeout: config.timeouts.defaultAction });
    const items = await this.benefitItems.evaluateAll((els) =>
      els.map((el) => ({
        text: el.innerText.replace(/\s+/g, ' ').trim(),
        disabled: el.className.includes('opacity-60'),
      }))
    );

    return {
      fullText: items.map((item) => item.text).join(' | '),
      enabledFeatures: items.filter((item) => !item.disabled).map((item) => item.text),
      disabledFeatures: items.filter((item) => item.disabled).map((item) => item.text),
    };
  }

  async getPageBodyText() {
    return (await this.page.locator('body').innerText()).trim();
  }
}

module.exports = CommercialPage;
