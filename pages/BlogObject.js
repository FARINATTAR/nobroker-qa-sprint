class BlogObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.blogHeading = page.getByRole('heading', { name: 'The NoBroker Times', exact: true });
    this.logInLink = page.getByText(/^Log in$/i).first();
    this.loginPopupHeading = page.getByText('Enter phone to continue', { exact: false }).first();
    this.blogLogo = page.locator('a:has(img[alt="The Nobroker Times Logo"])');
    this.articleCards = page.locator('a:has(h3)');
    this.searchInput = page.locator('input[placeholder="Search articles..."]:visible').first();
  }

  categoryCard(categorySlug) {
    return this.page.locator(`a[href*="/${categorySlug}/"]:visible`).first();
  }

  categoryHeading(heading) {
    return this.page.getByRole('heading', { name: heading, exact: true }).first();
  }

  get articleContent() {
    return this.page.locator('article.right_main_post');
  }

  get searchResults() {
    return this.searchInput.locator('xpath=..').locator('.resultBox');
  }
}

module.exports = { BlogObject };
