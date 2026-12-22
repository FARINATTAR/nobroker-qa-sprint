const DEFAULT_CONTACT_US_URL = 'https://www.nobroker.in/about/contact-us';

/**
 * Page Object for NoBroker Contact Us (Locators only).
 */
class ContactUsObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.url = process.env.CONTACT_US_URL || DEFAULT_CONTACT_US_URL;

    // Filter visible links so collapsed mobile/header duplicates are ignored
    this.sectionHeading = page.locator('.nb__1vS2i').first();
    this.supportEmailLink = page
      .locator('a[href^="mailto:assist@nobroker.in"]', { hasText: 'assist@nobroker.in' })
      .filter({ visible: true })
      .first();
    this.mediaEmailLink = page
      .locator('a[href^="mailto:"]', { hasText: 'media@nobroker.in' })
      .filter({ visible: true })
      .first();
    this.phoneLink = page
      .locator('a[href="tel:+919241700000"]')
      .filter({ visible: true })
      .first();
  }

  /**
   * Locate a visible social icon anchor matching the given domain.
   * @param {string} domain
   * @returns {import('@playwright/test').Locator}
   */
  socialLink(domain) {
    return this.page.locator(`a[href*="${domain}"]`).filter({ visible: true }).first();
  }

  /**
   * Locate an About sidebar tab by display text.
   * @param {string} tabName
   * @returns {import('@playwright/test').Locator}
   */
  sidebarTab(tabName) {
    return this.page.locator('.nb__o507g', { hasText: tabName }).first();
  }
}

module.exports = { DEFAULT_CONTACT_US_URL, ContactUsObject };
