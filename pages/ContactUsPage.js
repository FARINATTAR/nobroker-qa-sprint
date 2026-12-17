const { expect } = require('@playwright/test');
const { BasePage } = require('./MehakBasePage');

const DEFAULT_CONTACT_US_URL = 'https://www.nobroker.in/about/contact-us';

/**
 * Page Object for the NoBroker Contact Us page.
 * Verifies official email/phone support channels, social links, sidebar tabs, and responsive layout.
 */
class ContactUsPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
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
   * Open the Contact Us page and verify the section heading is loaded.
   * @param {string} [url]
   */
  async open(url = this.url) {
    const response = await this.navigate(url);
    // Ensure JS hydration completes before interacting with tabs in fast headless runs
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await expect(this.sectionHeading).toHaveText(/Contact Us/i, { timeout: 15000 });
    return response;
  }

  /**
   * Navigate to an invalid Contact Us path for negative 404 verification.
   * @param {string} [invalidPath]
   * @returns {Promise<import('@playwright/test').Response | null>}
   */
  async openInvalidPath(invalidPath = '/contact-us') {
    const targetUrl = new URL(invalidPath, this.url).toString();
    const response = await this.page.goto(targetUrl, { waitUntil: 'domcontentloaded' });
    return response;
  }

  /**
   * Verify support email, media email, and customer care phone links and href schemes.
   * @param {{ supportEmail: string, mediaEmail: string, supportPhone: string }} channels
   */
  async expectContactChannels({ supportEmail, mediaEmail, supportPhone }) {
    await expect(this.supportEmailLink).toBeVisible();
    await expect(this.supportEmailLink).toHaveText(supportEmail);
    await expect(this.supportEmailLink).toHaveAttribute('href', /mailto:assist@nobroker\.in/i);

    await expect(this.mediaEmailLink).toBeVisible();
    await expect(this.mediaEmailLink).toHaveText(mediaEmail);
    await expect(this.mediaEmailLink).toHaveAttribute('href', /Subject=Media/i);

    await expect(this.phoneLink).toBeVisible();
    await expect(this.phoneLink).toHaveText(supportPhone);
    await expect(this.phoneLink).toHaveAttribute('href', `tel:${supportPhone}`);
  }

  /**
   * Confirm each expected social platform link is visibly rendered.
   * @param {string[]} domains
   */
  async expectSocialDomains(domains) {
    for (const domain of domains) {
      const link = this.page.locator(`a[href*="${domain}"]`).filter({ visible: true }).first();
      await expect(link, `Visible social link for ${domain} should exist`).toBeVisible();
    }
  }

  /**
   * Click an About sidebar navigation tab and assert the resulting section heading.
   * @param {string} tabName
   * @param {string} expectedHeading
   */
  async switchSidebarTab(tabName, expectedHeading) {
    const tab = this.page.locator('.nb__o507g', { hasText: tabName }).first();
    const headingPattern = new RegExp(expectedHeading, 'i');
    await expect(async () => {
      await tab.click();
      await expect(this.sectionHeading).toHaveText(headingPattern, { timeout: 2000 });
    }).toPass({ timeout: 15000 });
  }

  /**
   * Verify the Contact Us page fits without horizontal overflow across target viewports.
   * @param {Array<{ width: number, height: number }>} viewports
   */
  async expectResponsiveWithoutOverflow(viewports) {
    for (const { width, height } of viewports) {
      await this.page.setViewportSize({ width, height });
      await expect(this.sectionHeading).toBeVisible();
      const hasOverflow = await this.page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(hasOverflow, `Horizontal overflow detected at ${width}x${height}`).toBe(false);
    }
  }
}

module.exports = { DEFAULT_CONTACT_US_URL, ContactUsPage };
