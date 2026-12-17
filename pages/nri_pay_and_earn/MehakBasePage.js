/**
 * Shared Base Page Object for Mehak's NoBroker Playwright modules.
 * Encapsulates common navigation and HTTP response validation logic.
 */
class BasePage {
  /**
   * @param {import('@playwright/test').Page} page - Playwright page instance
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Navigate to a URL and verify a successful HTTP response.
   * @param {string} url - Target destination URL
   * @param {{ waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' | 'commit' }} [options]
   * @returns {Promise<import('@playwright/test').Response>}
   */
  async navigate(url, { waitUntil = 'domcontentloaded' } = {}) {
    let response;
    let lastError;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        response = await this.page.goto(url, { waitUntil });
        lastError = null;
        break;
      } catch (error) {
        lastError = error;
        if (attempt === 2) throw error;
        await this.page.waitForTimeout(1000);
      }
    }
    if (lastError) {
      throw lastError;
    }
    if (!response) {
      throw new Error(`Navigation to ${url} did not return an HTTP response`);
    }
    if (!response.ok()) {
      throw new Error(`Navigation to ${url} failed with HTTP ${response.status()}`);
    }
    return response;
  }
}

module.exports = { BasePage };
