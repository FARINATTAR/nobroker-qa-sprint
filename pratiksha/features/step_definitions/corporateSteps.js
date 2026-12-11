const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { readJson, readCsv, getRowByCaseId } = require('../../utils/dataReader');

const testData = readJson('test-data/corporateEnquiryData.json');
const formCases = readCsv('test-data/enquiryFormData.csv');

function getFieldLocator(pageObj, fieldKey) {
  const fields = {
    name: pageObj.nameInput,
    company: pageObj.companyInput,
    phone: pageObj.phoneInput,
    email: pageObj.emailInput,
    city: pageObj.cityDropdown,
    employees: pageObj.employeesInput,
  };
  const locator = fields[fieldKey];
  expect(locator, `Unknown field key: ${fieldKey}`).toBeDefined();
  return locator;
}

function buildLongCompanyValue(row) {
  return row.companyFillChar.repeat(Number(row.companyLength));
}

Given('I open the Corporate Solutions page', async function () {
  await this.corporateSolutionsPage.open();
});

Given('I am on the Corporate Enquiry form', async function () {
  await this.corporateSolutionsPage.open();
  await this.corporateSolutionsPage.scrollToEnquiryForm();
});

When('I check the corporate offerings', async function () {
  await expect(this.corporateSolutionsPage.heroHeading).toBeVisible();
  await expect(this.corporateSolutionsPage.offeringsHeading).toBeVisible();
  await expect(this.corporateSolutionsPage.howItWorksHeading).toBeVisible();
  await expect(this.corporateSolutionsPage.employeeBenefitsHeading).toBeVisible();
});

When('I scroll to the enquiry form', async function () {
  await this.corporateSolutionsPage.scrollToEnquiryForm();
});

Then('all expected form fields and the submit button should be visible', async function () {
  const cfg = testData.solutionsPage;
  await expect(this.corporateSolutionsPage.formHeading).toContainText(cfg.formHeading);
  await expect(this.corporateSolutionsPage.formSubHeading).toContainText(cfg.formSubHeading);

  const fields = this.corporateSolutionsPage.getFormFields();
  expect(fields).toHaveLength(cfg.expectedFieldCount);
  for (const field of fields) {
    await expect(field).toBeVisible();
  }
  await expect(this.corporateSolutionsPage.connectButton).toHaveText(cfg.submitButtonText);
});

When('I click the City dropdown', async function () {
  await this.corporateSolutionsPage.click(this.corporateSolutionsPage.cityDropdown);
});

Then('the City dropdown should list all supported cities for {string}', async function (caseId) {
  const cfg = testData.solutionsPage;
  const cityCase = cfg.citySelectionCases[caseId];
  expect(cityCase, `City test case missing: ${caseId}`).toBeDefined();

  const cities = await this.corporateSolutionsPage.getSupportedCities();
  expect(cities).toEqual(cfg.supportedCities);
  for (const sample of cityCase.sampleCities) {
    expect(cities).toContain(sample);
  }
});

When('I select the city for {string} from the City dropdown', async function (caseId) {
  const cityCase = testData.solutionsPage.citySelectionCases[caseId];
  expect(cityCase, `City test case missing: ${caseId}`).toBeDefined();
  await this.corporateSolutionsPage.selectCity(cityCase.city);
});

Then('the city for {string} should be selected', async function (caseId) {
  const cityCase = testData.solutionsPage.citySelectionCases[caseId];
  expect(cityCase, `City test case missing: ${caseId}`).toBeDefined();
  await expect(this.corporateSolutionsPage.cityDropdown).toHaveValue(cityCase.expectedValue);
});

When('I leave all form fields blank', async function () {
  const page = this.corporateSolutionsPage;
  await expect(page.nameInput).toHaveValue('');
  await expect(page.companyInput).toHaveValue('');
  await expect(page.phoneInput).toHaveValue('');
  await expect(page.emailInput).toHaveValue('');
  await expect(page.cityDropdown).toHaveValue(testData.solutionsPage.defaultCityOptionValue);
  await expect(page.employeesInput).toHaveValue('');
});

When('I fill the enquiry form using test data {string}', async function (caseId) {
  const row = getRowByCaseId(formCases, caseId);
  await this.corporateSolutionsPage.fillEnquiryForm({
    name: row.name,
    company: row.company,
    email: row.email,
    city: row.city,
    employees: row.employees,
    phone: row.phone,
  });
});

When('I click the submit button', async function () {
  await this.corporateSolutionsPage.submitEnquiryForm();
});

Then('form submission should be blocked', async function () {
  expect(this.corporateSolutionsPage.formSubmitted).toBe(false);
});

Then('the required name field should be focused with a validation border', async function () {
  const cfg = testData.solutionsPage;
  const locator = getFieldLocator(this.corporateSolutionsPage, cfg.requiredNameFieldKey);
  await expect(locator).toBeFocused();
  await expect(locator).toHaveCSS('border-top-color', cfg.validationBorderColor);
});

Then(
  'form submission should be blocked with a validation border for {string}',
  async function (caseId) {
    const row = getRowByCaseId(formCases, caseId);
    const locator = getFieldLocator(this.corporateSolutionsPage, row.expectedFocusField);
    expect(this.corporateSolutionsPage.formSubmitted).toBe(false);
    await expect(locator).toHaveCSS(
      'border-top-color',
      testData.solutionsPage.validationBorderColor
    );
  }
);

When('I type the phone test input for {string}', async function (caseId) {
  const row = getRowByCaseId(formCases, caseId);
  await this.corporateSolutionsPage.typeInPhoneField(row.phone);
});

Then('the Phone number field should stay empty', async function () {
  await expect(this.corporateSolutionsPage.phoneInput).toHaveValue('');
});

Then('the target field for {string} should be focused with a validation border', async function (caseId) {
  const row = getRowByCaseId(formCases, caseId);
  const locator = getFieldLocator(this.corporateSolutionsPage, row.expectedFocusField);
  await expect(locator).toBeFocused();
  await expect(locator).toHaveCSS(
    'border-top-color',
    testData.solutionsPage.validationBorderColor
  );
});

When('I enter the long company name for {string}', async function (caseId) {
  const row = getRowByCaseId(formCases, caseId);
  this.layoutBefore = await this.corporateSolutionsPage.getCompanyFieldLayout();
  await this.corporateSolutionsPage.fillEnquiryForm({
    company: buildLongCompanyValue(row),
  });
});

Then(
  'the Company name field should accept the full value for {string} without breaking layout',
  async function (caseId) {
    const row = getRowByCaseId(formCases, caseId);
    const expectedValue = buildLongCompanyValue(row);
    const page = this.corporateSolutionsPage;

    await expect(page.companyInput).toHaveValue(expectedValue);
    const after = await page.getCompanyFieldLayout();

    expect(after.inputWidth).toBeCloseTo(this.layoutBefore.inputWidth, 1);
    expect(after.inputRight).toBeLessThanOrEqual(after.formRight + 1);
    expect(after.hasDocumentOverflow).toBe(false);
  }
);

Given('I open the Corporate Offers page', async function () {
  await this.corporateOffersPage.open();
});

When('I check the How it works section', async function () {
  await this.corporateOffersPage.scrollToHowItWorks();
  await expect(this.corporateOffersPage.howItWorksHeading).toBeVisible();
  await expect(this.corporateOffersPage.howItWorksHeading).toContainText(
    testData.corporateOffers.howItWorksHeading
  );
});

Then('all expected onboarding steps should appear in order', async function () {
  const steps = await this.corporateOffersPage.getOnboardingSteps();
  const expectedSteps = testData.corporateOffers.expectedSteps;

  expect(steps).toHaveLength(expectedSteps.length);
  expect(steps.map((step) => step.title)).toEqual(expectedSteps);
  for (const step of steps) {
    expect(step.description).not.toBe('');
  }
});

When('I scroll through the Corporate Offers page', async function () {
  await this.corporateOffersPage.scrollThroughOffersPage();
});

Then('the expected corporate email link should be visible', async function () {
  const expectedEmail = testData.corporateOffers.contactEmail;
  await expect(this.corporateOffersPage.corporateEmailLink).toBeVisible();
  await expect(this.corporateOffersPage.corporateEmailLink).toHaveAttribute(
    'href',
    `mailto:${expectedEmail}`
  );
});

Then('the expected discount and VIP benefits should be visible', async function () {
  const offersCfg = testData.corporateOffers;
  await expect(this.corporateOffersPage.discountHeading).toContainText(offersCfg.discountText);
  await expect(this.corporateOffersPage.vipBenefitCard).toContainText(offersCfg.vipText);
});
