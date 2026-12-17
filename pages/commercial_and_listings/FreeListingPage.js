const config = require('../../utils/pratikshaConfig');
const PageAction = require('./PratikshaPageAction');

class FreeListingPage extends PageAction {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.postFreeAdLink = page.locator('a', { hasText: /Post Free Property Ad/i }).first();
    this.pageHeading = page.locator('h1').first();
    this.nameInput = page.locator('#userName');
    this.mobileInput = page.locator('#userPhone');
    this.submitButton = page.locator('button', { hasText: /Start Posting Your Ad For FREE/i }).first();

    this.formContainer = page
      .locator('div, form')
      .filter({ has: this.nameInput })
      .filter({ has: this.submitButton })
      .last();

    this.cityDropdownTrigger = this.formContainer.locator('#citySelectContainer');
    this.propertyTypeOptions = this.formContainer.locator('.nb__3jjys .nb__1F4Bu');
    this.adTypeOptions = this.formContainer.locator('.nb__3fh0N .nb__1AqTi');
  }

  async openHomePage() {
    await this.navigate(config.routes.home);
    await this.postFreeAdLink.waitFor({ state: 'visible', timeout: config.timeouts.navigation });
  }

  async clickPostFreePropertyAd() {
    await this.click(this.postFreeAdLink);
    await this.page.waitForURL(new RegExp(config.routes.freeListing, 'i'), {
      timeout: config.timeouts.navigation,
    });
    await this.pageHeading.waitFor({ state: 'visible', timeout: config.timeouts.navigation });
  }

  async openListingPage() {
    await this.navigate(config.routes.freeListing);
    await this.nameInput.waitFor({ state: 'visible', timeout: config.timeouts.navigation });
  }

  async selectCity(cityName) {
    await this.scrollTo(this.cityDropdownTrigger);
    await this.click(this.cityDropdownTrigger);
    const cityOption = this.page
      .locator('[id^="react-select-2-option"]')
      .filter({ hasText: new RegExp(`^${cityName}$`, 'i') })
      .first();
    await this.click(cityOption);
  }

  async selectPropertyType(propertyType) {
    const option = this.propertyTypeOptions.getByText(propertyType, { exact: true }).first();
    await this.click(option);
  }

  async getVisibleAdTypes() {
    const texts = await this.adTypeOptions.allTextContents();
    return texts.map((item) => item.trim()).filter(Boolean);
  }

  async selectAdType(adType) {
    const option = this.adTypeOptions.getByText(adType, { exact: true }).first();
    await this.click(option);
  }

  async fillNameAndMobile(name, mobile) {
    if (name !== undefined && name !== '') {
      await this.fillInput(this.nameInput, name);
    }
    if (mobile !== undefined && mobile !== '') {
      await this.fillInput(this.mobileInput, mobile);
    }
  }

  async submitAdForm() {
    await this.click(this.submitButton);
    await this.page.waitForTimeout(400);
  }

  async getFormText() {
    return (await this.formContainer.innerText()).trim();
  }

  async getNameLayoutMetrics() {
    const box = await this.getBoundingBox(this.nameInput);
    const formBox = await this.getBoundingBox(this.formContainer);
    const hasDocumentOverflow = await this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );

    return {
      inputWidth: box ? box.width : 0,
      inputRight: box ? box.x + box.width : 0,
      formRight: formBox ? formBox.x + formBox.width : 0,
      hasDocumentOverflow,
    };
  }
}

module.exports = FreeListingPage;
