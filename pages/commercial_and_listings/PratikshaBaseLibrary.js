const config = require('../../utils/pratikshaConfig');

class BaseLibrary {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  async navigate(pathOrUrl) {
    const url = new URL(pathOrUrl, config.baseUrl).toString();
    const targetPath = new URL(url).pathname;
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        await this.page.goto(url, {
          waitUntil: 'domcontentloaded',
          timeout: config.timeouts.navigation,
        });
        return;
      } catch (error) {
        if (
          /Test timeout|Timeout \d+ms exceeded/.test(error.message) &&
          this.page.url().includes(targetPath)
        ) {
          const loaded = await this.page
            .waitForLoadState('domcontentloaded', { timeout: 5000 })
            .then(() => true)
            .catch(() => false);
          if (loaded) {
            return;
          }
        }

        if (/is interrupted by another navigation/.test(error.message)) {
          await this.page
            .waitForLoadState('domcontentloaded', { timeout: config.timeouts.navigation })
            .catch(() => {});
          if (this.page.url().includes(targetPath)) {
            return;
          }
        }

        const isTransientNavigationError =
          /ERR_NETWORK_CHANGED|ERR_CONNECTION_CLOSED|ERR_CONNECTION_RESET|ERR_INTERNET_DISCONNECTED|ERR_TIMED_OUT|ERR_ABORTED|ERR_FAILED|is interrupted by another navigation|Timeout \d+ms exceeded/.test(
            error.message
          );
        if (!isTransientNavigationError || attempt === maxAttempts) {
          throw error;
        }

        await this.page.waitForTimeout(1000);
      }
    }
  }

  async scrollTo(locator) {
    await locator.waitFor({ state: 'attached', timeout: config.timeouts.defaultAction });
    await locator.scrollIntoViewIfNeeded();
  }

  async click(locator) {
    await locator.waitFor({ state: 'visible', timeout: config.timeouts.defaultAction });
    await locator.click();
  }

  async fillInput(locator, value) {
    await locator.waitFor({ state: 'visible', timeout: config.timeouts.defaultAction });
    await locator.fill(String(value));
  }

  async typeSequentially(locator, value) {
    await locator.waitFor({ state: 'visible', timeout: config.timeouts.defaultAction });
    await locator.click();
    await locator.pressSequentially(String(value));
  }

  async selectByLabel(locator, label) {
    await locator.waitFor({ state: 'visible', timeout: config.timeouts.defaultAction });
    await locator.selectOption({ label });
  }

  async getValue(locator) {
    return locator.inputValue();
  }

  async getText(locator) {
    return (await locator.innerText()).trim();
  }

  async getBorderColor(locator) {
    return locator.evaluate((element) => getComputedStyle(element).borderTopColor);
  }

  async isFocused(locator) {
    return locator.evaluate((element) => document.activeElement === element);
  }

  async getBoundingBox(locator) {
    await locator.waitFor({ state: 'visible', timeout: config.timeouts.defaultAction });
    return locator.boundingBox();
  }
}

module.exports = BaseLibrary;
