// Base Page class containing common reusable Playwright actions
class BasePage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Navigate to a given URL and wait for DOM content to load.
   * @param {string} url
   */
  async navigateTo(url) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  }

  /**
   * Scroll to an element and click it.
   * @param {import('playwright').Locator} locator
   */
  async clickElement(locator) {
    await locator.scrollIntoViewIfNeeded();
    try {
      await locator.click({ timeout: 8000 });
    } catch (err) {
      // Dismiss late-appearing #modal-root city overlay if it intercepted the click
      const modalRoot = this.page.locator('#modal-root');
      if ((await modalRoot.innerText().catch(() => '')).trim().length > 0) {
        const mumbai = modalRoot.getByText('Mumbai', { exact: false }).first();
        if (await mumbai.isVisible().catch(() => false)) {
          await mumbai.click().catch(() => {});
        } else {
          await this.page.keyboard.press('Escape').catch(() => {});
        }
        await this.page.waitForTimeout(500);
        await locator.click();
      } else {
        throw err;
      }
    }
  }

  /**
   * Clear and fill an input field.
   * @param {import('playwright').Locator} locator
   * @param {string|number} value
   */
  async fillInput(locator, value) {
    await locator.scrollIntoViewIfNeeded();
    await locator.fill(String(value));
  }

  /**
   * Get the current value of an input field.
   * @param {import('playwright').Locator} locator
   * @returns {Promise<string>}
   */
  async getInputValue(locator) {
    return await locator.inputValue();
  }

  /**
   * Check whether a locator is visible on the page.
   * @param {import('playwright').Locator} locator
   * @returns {Promise<boolean>}
   */
  async isVisible(locator) {
    return await locator.isVisible();
  }
}

module.exports = { BasePage };
