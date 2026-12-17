const { expect } = require('@playwright/test');
const { BasePage } = require('./MehakBasePage');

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
 * Page Object for the NoBroker NRI Services module.
 * Supports enquiry form entry, country code selection, service popup navigation, and quick links.
 */
class NriServicesPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.url = process.env.NRI_BASE_URL || DEFAULT_NRI_URL;
    // Placeholder, CSS attribute, and role locators for the NRI enquiry form
    this.nameInput = page.getByPlaceholder('Name', { exact: true });
    this.phoneInput = page.getByPlaceholder('Phone Number', { exact: true });
    this.emailInput = page.getByPlaceholder('Email ID', { exact: true });
    this.countrySelector = page.locator('button[aria-label="Country selector"]');
    this.serviceSelect = page.locator('select[name="user_type"]');
    this.submitButton = page.getByRole('button', { name: 'Check Price', exact: true });
  }

  /**
   * Open the NRI services page and optionally register a CLS layout-shift observer.
   * @param {string} [url]
   * @param {{ measureLayoutShift?: boolean }} [options]
   */
  async open(url = this.url, { measureLayoutShift = false } = {}) {
    if (measureLayoutShift) {
      await this.page.addInitScript(() => {
        window.__nriLayoutShift = 0;
        if ('PerformanceObserver' in window) {
          new PerformanceObserver((entries) => {
            for (const entry of entries.getEntries()) {
              if (!entry.hadRecentInput) {
                window.__nriLayoutShift += entry.value;
              }
            }
          }).observe({ type: 'layout-shift', buffered: true });
        }
      });
    }

    return this.navigate(url);
  }

  /**
   * Click an NRI service card/link that opens in a new tab and verify its heading loads.
   * @param {string} serviceName
   */
  async openService(serviceName) {
    const service = serviceLinks[serviceName];
    if (!service) {
      throw new Error(`No service link is configured for "${serviceName}"`);
    }

    const link = this.page.locator(service.selector).first();
    if ((await link.count()) === 0) {
      throw new Error(`The NRI page does not contain a link for "${serviceName}"`);
    }

    const href = await link.getAttribute('href');
    if (!href) {
      throw new Error(`The "${serviceName}" link has no destination`);
    }

    const destination = new URL(href, this.page.url());
    const popupPromise = this.page.waitForEvent('popup');
    await link.click();
    this.page = await popupPromise;
    await this.page.waitForURL(
      (url) => url.pathname.replace(/\/$/, '') === destination.pathname.replace(/\/$/, ''),
      { timeout: 15000, waitUntil: 'commit' },
    );

    const response = await this.page.request.get(this.page.url());
    if (!response.ok()) {
      throw new Error(`The "${serviceName}" page returned HTTP ${response.status()}`);
    }
    await expect(this.page.getByRole('heading', { name: service.heading }).first()).toBeVisible();
  }

  /**
   * Select a country code from the NRI phone country selector dropdown.
   * @param {string} countryName
   * @param {string} countryCode - Two-letter ISO code (e.g. 'us', 'gb')
   */
  async chooseCountry(countryName, countryCode) {
    const selectedCountry = await this.countrySelector.getAttribute('data-country');
    if (selectedCountry !== countryCode) {
      await this.countrySelector.click();
      await this.page.getByRole('option', { name: new RegExp(countryName, 'i') }).click();
    }
    await expect(this.countrySelector).toHaveAttribute('data-country', countryCode);
  }

  /**
   * Read all country options listed in the country selector dropdown.
   * @returns {Promise<string[]>}
   */
  async getCountryOptions() {
    await this.countrySelector.click();
    const options = await this.page.getByRole('option').allTextContents();
    await this.countrySelector.click();
    return options;
  }

  /**
   * Populate all NRI enquiry form fields.
   * @param {{ name: string, phone: string, email: string, service?: string }} data
   */
  async fillEnquiry({ name, phone, email, service }) {
    await this.nameInput.fill(name);
    await this.chooseCountry('United States', 'us');
    await this.phoneInput.fill(phone);
    await this.emailInput.fill(email);
    if (service) {
      await this.serviceSelect.selectOption({ label: service });
    }
  }

  /**
   * Assert all entered NRI enquiry form values match expected input data.
   * @param {{ name: string, phone: string, email: string, service: string }} data
   */
  async expectEnquiryValues({ name, phone, email, service }) {
    await expect(this.nameInput).toHaveValue(name);
    const enteredPhone = (await this.phoneInput.inputValue()).replace(/\D/g, '');
    expect(enteredPhone).toBe(phone.replace(/\D/g, ''));
    await expect(this.emailInput).toHaveValue(email);
    const selectedService = await this.serviceSelect.locator('option:checked').textContent();
    expect(selectedService?.trim()).toBe(service);
  }

  /**
   * Click the Check Price submit button on the NRI enquiry form.
   */
  async submitEnquiry() {
    await this.submitButton.click();
  }

  /**
   * Verify confirmation or OTP verification prompt appears after enquiry submission.
   */
  async expectSubmissionConfirmation() {
    await expect(
      this.page.getByText(/thank you|success|request (?:is )?(?:submitted|received)|verification code|enter otp/i).first(),
    ).toBeVisible({ timeout: 20000 });
  }

  /**
   * Extract Quick Links section anchors using XPath parent traversal from heading.
   * @returns {Promise<Array<{ text: string, href: string }>>}
   */
  async getQuickLinks() {
    const section = this.page
      .getByRole('heading', { name: 'Quick Links', exact: true })
      .locator('xpath=../..');
    return section.locator('a[href]').evaluateAll((anchors) =>
      anchors
        .map((anchor) => ({
          text: anchor.innerText.trim().replace(/\s+/g, ' '),
          href: anchor.href,
        }))
    );
  }
}

module.exports = { DEFAULT_NRI_URL, NriServicesPage };
