const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { loadBlogCategoryData, readExcelValues } = require('../../utils/testDataReader');

const HOME_URL = 'https://www.nobroker.in/';
const BLOG_URL = 'https://www.nobroker.in/blog';

function getExcelValue(world, columnName) {
  if (!world.excelTestData) {
    throw new Error('Read the Excel test data before requesting a column value');
  }

  return readExcelValues(
    world.excelTestData.sheetName,
    world.excelTestData.rowNumber,
    columnName
  );
}

Given('a guest visits the NoBroker home page', async function () {
  await this.blogAction.openBlogHome(HOME_URL);
  await expect(this.blogAction.blogObj.logInLink).toBeVisible();
});

Given('the guest opens the NoBroker Blog page', async function () {
  await this.blogAction.openBlogHome(BLOG_URL);
});

When(
  'the guest selects the {string} category with heading {string}',
  async function (category, heading) {
    const categoryData = loadBlogCategoryData().find((item) => item.category === category);
    if (!categoryData) {
      throw new Error(`Unsupported blog category: ${category}`);
    }
    if (categoryData.expectedHeading !== heading) {
      throw new Error(`Category heading in the feature does not match test data for "${category}"`);
    }

    await this.blogAction.navigateToCategory(categoryData.categorySlug, categoryData.expectedHeading);
  }
);

When('the guest opens the first visible blog article', async function () {
  await this.blogAction.openFirstArticle();
});

When('I select the blog category from column {string}', async function (columnName) {
  await this.blogAction.navigateToCategory(
    getExcelValue(this, columnName),
    getExcelValue(this, 'expectedHeading')
  );
});

Then('I verify the blog heading from column {string}', async function (columnName) {
  await expect(
    this.blogAction.blogObj.categoryHeading(getExcelValue(this, columnName))
  ).toBeVisible();
});

When('the guest searches for invalid text {string}', async function (query) {
  await this.blogAction.searchForInvalidArticle(query);
});

When('the guest clicks the NoBroker Blog logo', async function () {
  await this.blogAction.clickBlogLogo();
});

Then('the Blog page should be displayed without a login popup', async function () {
  await this.blogAction.verifyBlogAccessibleWithoutLogin();
});

Then(
  'the category heading {string} and relevant articles should be displayed',
  async function (heading) {
    await expect(this.blogAction.blogObj.categoryHeading(heading)).toBeVisible();
    await expect(this.blogAction.blogObj.articleCards.first()).toBeVisible();
  }
);

Then(
  'the article headline, readable text, and images should be displayed without a login popup',
  async function () {
    const articleContent = this.blogAction.blogObj.articleContent;
    await expect(articleContent.locator('h1').first()).toBeVisible();
    await expect(articleContent.locator('p:visible').first()).toBeVisible();
    await expect(articleContent.locator('img:visible').first()).toBeVisible();
    await expect(this.blogAction.blogObj.loginPopupHeading).toBeHidden();
  }
);

Then(
  'no matching search results should be displayed and the Blog page should remain usable',
  async function () {
    await expect(this.page.locator('body')).toBeVisible();
    await expect(this.blogAction.blogObj.blogHeading).toBeVisible();
    await expect(this.blogAction.blogObj.searchResults).toBeVisible();
    await expect(this.blogAction.blogObj.searchResults.locator('a')).toHaveCount(0);
  }
);

Then('the Blog homepage should be displayed', async function () {
  await expect(this.page).toHaveURL(/https:\/\/www\.nobroker\.in\/blog\/?$/);
  await expect(this.blogAction.blogObj.blogHeading).toBeVisible();
});
