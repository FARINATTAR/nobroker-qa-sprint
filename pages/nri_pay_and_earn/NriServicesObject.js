const DEFAULT_NRI_URL = 'https://www.nobroker.in/nri/';

// Mapping of NRI service link selectors and their expected destination headings
const serviceLinks = {
  'Rental Agreement': {
    selector: 'a[href*="/nri/rental-agreement"]',
    heading: /rental agreement/i,
  },
  'Legal Assistance': {
    selector: 'a[href*="/nri/legal/"]',
    heading: /nri legal services/i,
  },
  'NRI Tax Filing': {
    selector: 'a[href*="/nri/tax/"]',
    heading: /nri tax filing/i,
  },
};

/**
 * Page Object for NoBroker NRI Services (Locators only).
 */
class NriServicesObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.url = process.env.NRI_BASE_URL || DEFAULT_NRI_URL;

    // Placeholder, CSS attribute, and role locators for the NRI enquiry form
    this.nameInput = page.getByPlaceholder('Name', { exact: true });
    this.phoneInput = page.getByPlaceholder('Phone Number', { exact: true });
    this.emailInput = page.getByPlaceholder('Email ID', { exact: true });
    this.countrySelector = page.locator('button[aria-label="Country selector"]');
    this.countryOptions = page.getByRole('option');
    this.serviceSelect = page.locator('select[name="user_type"]');
    this.selectedServiceOption = this.serviceSelect.locator('option:checked');
    this.submitButton = page.getByRole('button', { name: 'Check Price', exact: true });
    this.confirmationPrompt = page
      .getByText(/thank you|success|request (?:is )?(?:submitted|received)|verification code|enter otp/i)
      .first();
    this.quickLinksSection = page
      .getByRole('heading', { name: 'Quick Links', exact: true })
      .locator('xpath=../..');
  }

  /**
   * Locate an NRI service card anchor by CSS selector.
   * @param {string} selector
   * @returns {import('@playwright/test').Locator}
   */
  serviceLink(selector) {
    return this.page.locator(selector).first();
  }

  /**
   * Locate a country dropdown option matching the country name.
   * @param {string} countryName
   * @returns {import('@playwright/test').Locator}
   */
  countryOption(countryName) {
    return this.page.getByRole('option', { name: new RegExp(countryName, 'i') });
  }
}

module.exports = { DEFAULT_NRI_URL, serviceLinks, NriServicesObject };
