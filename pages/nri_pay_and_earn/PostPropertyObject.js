const DEFAULT_POST_PROPERTY_URL = 'https://www.nobroker.in/list-your-property-for-rent-sale';

/**
 * Page Object for NoBroker Post Property (Locators only).
 */
class PostPropertyObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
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

    // Mandatory validation messages shown on blank submit
    this.nameRequiredError = page.getByText('Enter your name', { exact: true });
    this.mobileRequiredError = page.getByText('Enter valid mobile number', { exact: true });
    this.cityRequiredError = page.getByText('Please select a valid city', { exact: true });
  }

  /**
   * Locate a React-Select city dropdown option by city name.
   * @param {string} cityName
   * @returns {import('@playwright/test').Locator}
   */
  cityOption(cityName) {
    return this.page
      .locator('[id^="react-select-2-option"]')
      .filter({ hasText: new RegExp(`^${cityName}$`, 'i') })
      .first();
  }

  /**
   * Locate a property category pill (Residential, Commercial, or Land/Plot).
   * @param {string} propertyType
   * @returns {import('@playwright/test').Locator}
   */
  propertyTypeOption(propertyType) {
    return this.propertyTypeOptions.getByText(propertyType, { exact: true }).first();
  }

  /**
   * Locate an ad type pill (Rent, Resale, PG/Hostel, or Flatmates).
   * @param {string} adType
   * @returns {import('@playwright/test').Locator}
   */
  adTypeOption(adType) {
    return this.adTypeOptions.getByText(adType, { exact: true }).first();
  }
}

module.exports = { DEFAULT_POST_PROPERTY_URL, PostPropertyObject };
