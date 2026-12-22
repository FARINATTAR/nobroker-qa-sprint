const { expect } = require('@playwright/test');
const { BasePage } = require('./MehakBasePage');
const { DEFAULT_CONTACT_US_URL, ContactUsObject } = require('./ContactUsObject');

/**
 * Page Actions for the NoBroker Contact Us page.
 * Verifies official email/phone support channels, social links, sidebar tabs, and responsive layout.
 */
class ContactUsAction extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.contactUsObject = new ContactUsObject(page);
    this.url = this.contactUsObject.url;
  }

  /**
   * Open the Contact Us page and verify the section heading is loaded.
   * @param {string} [url]
   */
  async open(url = this.contactUsObject.url) {
    const response = await this.navigate(url);
    // Ensure JS hydration completes before interacting with tabs in fast headless runs
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await expect(this.contactUsObject.sectionHeading).toHaveText(/Contact Us/i, { timeout: 15000 });
    return response;
  }

  /**
   * Navigate to an invalid Contact Us path for negative 404 verification.
   * @param {string} [invalidPath]
   * @returns {Promise<import('@playwright/test').Response | null>}
   */
  async openInvalidPath(invalidPath = '/contact-us') {
    const targetUrl = new URL(invalidPath, this.contactUsObject.url).toString();
    const response = await this.page.goto(targetUrl, { waitUntil: 'domcontentloaded' });
    return response;
  }

  /**
   * Verify support email, media email, and customer care phone links and href schemes.
   * @param {{ supportEmail: string, mediaEmail: string, supportPhone: string }} channels
   */
  async expectContactChannels({ supportEmail, mediaEmail, supportPhone }) {
    await expect(this.contactUsObject.supportEmailLink).toBeVisible();
    await expect(this.contactUsObject.supportEmailLink).toHaveText(supportEmail);
    await expect(this.contactUsObject.supportEmailLink).toHaveAttribute(
      'href',
      /mailto:assist@nobroker\.in/i,
    );

    await expect(this.contactUsObject.mediaEmailLink).toBeVisible();
    await expect(this.contactUsObject.mediaEmailLink).toHaveText(mediaEmail);
    await expect(this.contactUsObject.mediaEmailLink).toHaveAttribute('href', /Subject=Media/i);

    await expect(this.contactUsObject.phoneLink).toBeVisible();
    await expect(this.contactUsObject.phoneLink).toHaveText(supportPhone);
    await expect(this.contactUsObject.phoneLink).toHaveAttribute('href', `tel:${supportPhone}`);
  }

  /**
   * Confirm each expected social platform link is visibly rendered.
   * @param {string[]} domains
   */
  async expectSocialDomains(domains) {
    for (const domain of domains) {
      const link = this.contactUsObject.socialLink(domain);
      await expect(link, `Visible social link for ${domain} should exist`).toBeVisible();
    }
  }

  /**
   * Click an About sidebar navigation tab and assert the resulting section heading.
   * @param {string} tabName
   * @param {string} expectedHeading
   */
  async switchSidebarTab(tabName, expectedHeading) {
    const tab = this.contactUsObject.sidebarTab(tabName);
    const headingPattern = new RegExp(expectedHeading, 'i');
    await expect(async () => {
      await tab.click();
      await expect(this.contactUsObject.sectionHeading).toHaveText(headingPattern, { timeout: 2000 });
    }).toPass({ timeout: 15000 });
  }

  /**
   * Verify the Contact Us page fits without horizontal overflow across target viewports.
   * @param {Array<{ width: number, height: number }>} viewports
   */
  async expectResponsiveWithoutOverflow(viewports) {
    for (const { width, height } of viewports) {
      await this.page.setViewportSize({ width, height });
      await expect(this.contactUsObject.sectionHeading).toBeVisible();
      const hasOverflow = await this.page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow, `Horizontal overflow detected at ${width}x${height}`).toBe(false);
    }
  }
}

module.exports = { DEFAULT_CONTACT_US_URL, ContactUsAction };
