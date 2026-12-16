const { BaseClass } = require('../BaseClass/BaseClassLibrary.spec');
const { BlogObject } = require('../PageObject/BlogObject.spec');

class BlogAction extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Expect} expect
   */
  constructor(page, expect) {
    super(page, expect);
    this.blogObj = new BlogObject(page);
  }

  switchActivePage(activePage) {
    this.page = activePage;
    this.blogObj = new BlogObject(activePage);
  }

  async openBlogHome(url = 'https://www.nobroker.in/blog') {
    await this.launchbrowserandgotourl(url);
  }

  async verifyBlogAccessibleWithoutLogin() {
    await this.expect(this.blogObj.blogHeading).toBeVisible({ timeout: 20000 });
    await this.expect(this.blogObj.loginPopupHeading).toBeHidden();
  }

  async navigateToCategory(categorySlug, expectedHeading) {
    const categoryCard = this.blogObj.categoryCard(categorySlug);
    await categoryCard.waitFor({ state: 'visible', timeout: 15000 });
    await this.openLink(categoryCard);
    await this.expect(this.page).toHaveURL(new RegExp(`/blog/${categorySlug}/?$`), { timeout: 20000 });
    await this.expect(this.blogObj.categoryHeading(expectedHeading)).toBeVisible({ timeout: 20000 });
    await this.blogObj.articleCards.first().waitFor({ state: 'visible', timeout: 15000 });
  }

  async openFirstArticle() {
    const firstArticle = this.blogObj.articleCards.first();
    await firstArticle.waitFor({ state: 'visible', timeout: 15000 });
    await this.openLink(firstArticle);
    await this.blogObj.articleContent.waitFor({ state: 'visible', timeout: 20000 });
  }

  async searchForInvalidArticle(query) {
    const searchInput = this.blogObj.searchInput;
    await searchInput.waitFor({ state: 'visible', timeout: 15000 });
    await searchInput.fill(query);
    await searchInput.press('Enter');
    await this.humanPause(800, 1200);
  }

  async clickBlogLogo() {
    await this.blogObj.blogLogo.waitFor({ state: 'visible', timeout: 15000 });
    await this.blogObj.blogLogo.click();
    await this.humanPause(500, 800);
  }

  async openLink(locator) {
    const popupPromise = this.page.waitForEvent('popup', { timeout: 3000 }).catch(() => null);
    await locator.click();
    const popupPage = await popupPromise;

    if (popupPage) {
      await popupPage.waitForLoadState('domcontentloaded', { timeout: 30000 });
      this.switchActivePage(popupPage);
      return;
    }

    await this.page.waitForLoadState('domcontentloaded', { timeout: 30000 });
  }
}

module.exports = { BlogAction };
