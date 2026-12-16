class BasePage {
  constructor(page) {
    this.page = page;
  }

  async navigate(url, { waitUntil = 'domcontentloaded' } = {}) {
    const response = await this.page.goto(url, { waitUntil });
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
