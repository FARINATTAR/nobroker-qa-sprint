const { expect } = require('@playwright/test');
const { BasePage } = require('./MehakBasePage');

const DEFAULT_POST_PROPERTY_URL = 'https://www.nobroker.in/list-your-property-for-rent-sale';

/**
 * Page Object for the NoBroker Post Property (Free Listing) entry page.
 * Handles owner inputs, city picker, property/ad type selection, and blank-submit validation.
 */
class PostPropertyPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.url = process.env.POST_PROPERTY_URL || DEFAULT_POST_PROPERTY_URL;
    // Role, ID, and CSS class locators for the property listing entry form
    this.heading = page.getByRole('heading', { name: /Sell or Rent your Property For Free/i });
    this.nameInput = page.locator('#userName');
    this.emailInput = page.locator('#login-signup-form__email-input');
    this.phoneInput = page.locator('#userPhone');
    this.cityContainer = page.locator('#citySelectContainer');
    this.propertyTypeOptions = page.locator('.nb__3jjys .nb__1F4Bu');
    this.adTypeOptions = page.locator('.nb__3fh0N .nb__1AqTi');
    this.submitButton = page.getByRole('button', { name: /Start Posting Your Ad For FREE/i });
  }

  /**
   * Open the Post Property page and confirm the heading and Name input are visible.
   * @param {string} [url]
   */
  async open(url = this.url) {
    const response = await this.navigate(url);
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await expect(this.heading).toBeVisible({ timeout: 20000 });
    await expect(this.nameInput).toBeVisible({ timeout: 25000 });
    return response;
  }

  /**
   * Open the React-Select city dropdown and choose the matching city.
   * @param {string} cityName
   */
  async selectCity(cityName) {
    await this.cityContainer.click();
    const cityOption = this.page
      .locator('[id^="react-select-2-option"]')
      .filter({ hasText: new RegExp(`^${cityName}$`, 'i') })
      .first();
    await cityOption.click();
    await expect(this.cityContainer).toContainText(cityName);
  }

  /**
   * Select a property category (Residential, Commercial, or Land/Plot).
   * @param {string} propertyType
   */
  async selectPropertyType(propertyType) {
    const option = this.propertyTypeOptions.getByText(propertyType, { exact: true }).first();
    await option.click();
  }

  /**
   * Select a property ad type (Rent, Resale, PG/Hostel, or Flatmates).
   * @param {string} adType
   */
  async selectAdType(adType) {
    const option = this.adTypeOptions.getByText(adType, { exact: true }).first();
    await option.click();
  }

  /**
   * Fill owner contact details, city, property type, and ad type.
   * @param {{ name: string, email: string, phone: string, city: string, propertyType?: string, adType?: string }} data
   */
  async fillListingDetails({ name, email, phone, city, propertyType, adType }) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.phoneInput.fill(phone);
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
    await expect(this.nameInput).toHaveValue(name);
    await expect(this.emailInput).toHaveValue(email);
    const enteredPhone = (await this.phoneInput.inputValue()).replace(/\D/g, '');
    expect(enteredPhone).toBe(phone.replace(/\D/g, ''));
    await expect(this.cityContainer).toContainText(city);
  }

  /**
   * Click the Start Posting Your Ad For FREE submit button.
   */
  async submitBlankForm() {
    await this.submitButton.click();
  }

  /**
   * Assert the page stays on the listing route and displays mandatory field validation errors.
   */
  async expectMandatoryValidationErrors() {
    expect(new URL(this.page.url()).pathname).toContain('/list-your-property-for-rent-sale');
    await expect(this.page.getByText('Enter your name', { exact: true })).toBeVisible();
    await expect(this.page.getByText('Enter valid mobile number', { exact: true })).toBeVisible();
    await expect(this.page.getByText('Please select a valid city', { exact: true })).toBeVisible();
  }
}

module.exports = { DEFAULT_POST_PROPERTY_URL, PostPropertyPage };
