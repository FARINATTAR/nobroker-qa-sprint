const { expect } = require('@playwright/test');
const { BasePage } = require('./MehakBasePage');
const { DEFAULT_POST_PROPERTY_URL, PostPropertyObject } = require('./PostPropertyObject');

/**
 * Page Actions for the NoBroker Post Property (Free Listing) entry page.
 * Handles owner inputs, city picker, property/ad type selection, and blank-submit validation.
 */
class PostPropertyAction extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.postPropertyObject = new PostPropertyObject(page);
    this.url = this.postPropertyObject.url;
  }

  /**
   * Open the Post Property page and confirm the heading and Name input are visible.
   * @param {string} [url]
   */
  async open(url = this.postPropertyObject.url) {
    const response = await this.navigate(url);
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await expect(this.postPropertyObject.heading).toBeVisible({ timeout: 20000 });
    await expect(this.postPropertyObject.nameInput).toBeVisible({ timeout: 25000 });
    return response;
  }

  /**
   * Open the React-Select city dropdown and choose the matching city.
   * @param {string} cityName
   */
  async selectCity(cityName) {
    await this.postPropertyObject.cityContainer.click();
    await this.postPropertyObject.cityOption(cityName).click();
    await expect(this.postPropertyObject.cityContainer).toContainText(cityName);
  }

  /**
   * Select a property category (Residential, Commercial, or Land/Plot).
   * @param {string} propertyType
   */
  async selectPropertyType(propertyType) {
    await this.postPropertyObject.propertyTypeOption(propertyType).click();
  }

  /**
   * Select a property ad type (Rent, Resale, PG/Hostel, or Flatmates).
   * @param {string} adType
   */
  async selectAdType(adType) {
    await this.postPropertyObject.adTypeOption(adType).click();
  }

  /**
   * Fill owner contact details, city, property type, and ad type.
   * @param {{ name: string, email: string, phone: string, city: string, propertyType?: string, adType?: string }} data
   */
  async fillListingDetails({ name, email, phone, city, propertyType, adType }) {
    await this.postPropertyObject.nameInput.fill(name);
    await this.postPropertyObject.emailInput.fill(email);
    await this.postPropertyObject.phoneInput.fill(phone);
    await this.selectCity(city);
    if (propertyType) {
      await this.selectPropertyType(propertyType);
    }
    if (adType) {
      await this.selectAdType(adType);
    }
  }

  /**
   * Verify entered owner details and selected city match expected values.
   * @param {{ name: string, email: string, phone: string, city: string }} data
   */
  async expectListingValues({ name, email, phone, city }) {
    await expect(this.postPropertyObject.nameInput).toHaveValue(name);
    await expect(this.postPropertyObject.emailInput).toHaveValue(email);
    const enteredPhone = (await this.postPropertyObject.phoneInput.inputValue()).replace(/\D/g, '');
    expect(enteredPhone).toBe(phone.replace(/\D/g, ''));
    await expect(this.postPropertyObject.cityContainer).toContainText(city);
  }

  /**
   * Click the Start Posting Your Ad For FREE submit button.
   */
  async submitBlankForm() {
    await this.postPropertyObject.submitButton.click();
  }

  /**
   * Assert the page stays on the listing route and displays mandatory field validation errors.
   */
  async expectMandatoryValidationErrors() {
    expect(new URL(this.page.url()).pathname).toContain('/list-your-property-for-rent-sale');
    await expect(this.postPropertyObject.nameRequiredError).toBeVisible();
    await expect(this.postPropertyObject.mobileRequiredError).toBeVisible();
    await expect(this.postPropertyObject.cityRequiredError).toBeVisible();
  }
}

module.exports = { DEFAULT_POST_PROPERTY_URL, PostPropertyAction };
