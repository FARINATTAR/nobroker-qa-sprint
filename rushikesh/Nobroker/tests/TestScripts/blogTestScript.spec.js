const { test, expect } = require('@playwright/test');
const { BlogAction } = require('../PageAction/BlogAction.spec');
const { loadBlogCategoryData } = require('../TestData/BlogTestData.spec');

const HOME_URL = 'https://www.nobroker.in/';
const BLOG_URL = 'https://www.nobroker.in/blog';

test.describe('NoBroker Blog Automation', () => {
  test('TC_01 [Static] - Verify the Blog page opens without login', async ({ page }) => {
    const blogAction = new BlogAction(page, expect);

    await blogAction.openBlogHome(HOME_URL);
    await expect(blogAction.blogObj.logInLink).toBeVisible();
    await blogAction.openBlogHome(BLOG_URL);
    await blogAction.verifyBlogAccessibleWithoutLogin();
  });

  const blogCategories = loadBlogCategoryData();

  for (const data of blogCategories) {
    test(`TC_02 [Parameterized] - Verify ${data.category} category displays relevant articles`, async ({ page }) => {
      const blogAction = new BlogAction(page, expect);

      await blogAction.openBlogHome(BLOG_URL);
      await blogAction.navigateToCategory(data.categorySlug, data.expectedHeading);
      await expect(blogAction.blogObj.articleCards.first()).toBeVisible();
    });
  }

  test('TC_03 [Positive] - Verify a guest can open and read a blog article', async ({ page }) => {
    const blogAction = new BlogAction(page, expect);

    await blogAction.openBlogHome(BLOG_URL);
    await blogAction.openFirstArticle();
    await expect(blogAction.blogObj.articleContent.locator('h1').first()).toBeVisible();
    await expect(blogAction.blogObj.articleContent.locator('p:visible').first()).toBeVisible();
    await expect(blogAction.blogObj.articleContent.locator('img:visible').first()).toBeVisible();
    await expect(blogAction.blogObj.loginPopupHeading).toBeHidden();
  });

  test('TC_04 [Negative] - Verify an invalid blog search returns no results without crashing', async ({ page }) => {
    const blogAction = new BlogAction(page, expect);

    await blogAction.openBlogHome(BLOG_URL);
    await blogAction.searchForInvalidArticle('xqz987@#$%');
    await expect(page.locator('body')).toBeVisible();
    await expect(blogAction.blogObj.blogHeading).toBeVisible();
    await expect(blogAction.blogObj.searchResults).toBeVisible();
    await expect(blogAction.blogObj.searchResults.locator('a')).toHaveCount(0);
  });

  test('TC_05 [BDD] - Verify clicking the NoBroker logo returns to the Blog homepage', async ({ page }) => {
    const blogAction = new BlogAction(page, expect);

    await test.step('Given a guest user is on the NoBroker Blog page', async () => {
      await blogAction.openBlogHome(BLOG_URL);
      await blogAction.verifyBlogAccessibleWithoutLogin();
    });

    await test.step('When the user clicks the NoBroker logo', async () => {
      await blogAction.clickBlogLogo();
    });

    await test.step('Then the Blog homepage is displayed', async () => {
      await expect(page).toHaveURL(/https:\/\/www\.nobroker\.in\/blog\/?$/);
      await expect(blogAction.blogObj.blogHeading).toBeVisible();
    });
  });
});
