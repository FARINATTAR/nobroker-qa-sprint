const { test, expect } = require('@playwright/test');
const CorporateSolutionsPage = require('../PageObject/CorporateSolutionsPage');
const CorporateOffersPage = require('../PageObject/CorporateOffersPage');
const testData = require('../../test-data/corporateEnquiryData');

test.describe('TS_Corporate_03 - NoBroker Corporate Partnership', () => {
  let solutionsPage;
  let offersPage;

  test.beforeEach(async ({ page }) => {
    solutionsPage = new CorporateSolutionsPage(page);
    offersPage = new CorporateOffersPage(page);
  });

  test('@TC_CE_01 @Positive loads corporate offerings and the enquiry form', async () => {
    await solutionsPage.open();
    await expect(solutionsPage.heroHeading).toBeVisible();
    await expect(solutionsPage.offeringsHeading).toBeVisible();
    await expect(solutionsPage.howItWorksHeading).toBeVisible();
    await expect(solutionsPage.employeeBenefitsHeading).toBeVisible();

    await solutionsPage.scrollToEnquiryForm();
    await expect(solutionsPage.formHeading).toContainText('Loved what you saw?');
    await expect(solutionsPage.formSubHeading).toContainText('time to get started!');

    const fields = solutionsPage.getFormFields();
    expect(fields).toHaveLength(6);
    for (const field of fields) {
      await expect(field).toBeVisible();
    }
    await expect(solutionsPage.connectButton).toHaveText('Connect with us');
  });

  test('@TC_CE_02 @Positive lists supported cities and selects Pune', async () => {
    await solutionsPage.open();
    const cities = await solutionsPage.getSupportedCities();
    expect(cities).toEqual(testData.supportedCities);

    await solutionsPage.selectCity(testData.validEnquiry.city);
    await expect(solutionsPage.cityDropdown).toHaveValue(testData.validEnquiry.city.toLowerCase());
  });

  test('@TC_CE_03 @Negative blocks blank submission and highlights the name field', async () => {
    await solutionsPage.open();
    await solutionsPage.scrollToEnquiryForm();
    await solutionsPage.submitEnquiryForm();

    expect(solutionsPage.formSubmitted).toBe(false);
    await expect(solutionsPage.nameInput).toBeFocused();
    await expect(solutionsPage.nameInput).toHaveCSS('border-top-color', 'rgb(255, 0, 0)');
  });

  test('@TC_CE_04 @Negative rejects a short phone number', async () => {
    test.fail(
      true,
      'The live site currently accepts short phone numbers; remove this marker after site validation is fixed.'
    );
    await solutionsPage.open();
    await solutionsPage.fillEnquiryForm({
      ...testData.validEnquiry,
      phone: testData.invalidInputs.shortPhone,
    });
    await solutionsPage.submitEnquiryForm();

    expect(solutionsPage.formSubmitted).toBe(false);
    await expect(solutionsPage.phoneInput).toHaveCSS('border-top-color', 'rgb(255, 0, 0)');
  });

  test('@TC_CE_05 @Negative blocks alphabetic phone input', async () => {
    await solutionsPage.open();
    await solutionsPage.typeInPhoneField(testData.invalidInputs.alphabeticPhone);
    await expect(solutionsPage.phoneInput).toHaveValue('');
  });

  test('@TC_CE_06 @Negative rejects an invalid official email', async () => {
    await solutionsPage.open();
    await solutionsPage.fillEnquiryForm({
      ...testData.validEnquiry,
      email: testData.invalidInputs.invalidEmail,
    });
    await solutionsPage.submitEnquiryForm();

    expect(solutionsPage.formSubmitted).toBe(false);
    await expect(solutionsPage.emailInput).toBeFocused();
    await expect(solutionsPage.emailInput).toHaveCSS('border-top-color', 'rgb(255, 0, 0)');
  });

  for (const employees of [
    testData.invalidInputs.zeroEmployees,
    testData.invalidInputs.negativeEmployees,
  ]) {
    test(`@TC_CE_07 @Negative rejects employee count ${employees}`, async () => {
      test.fail(
        true,
        'The live site currently accepts zero and negative employee counts; remove this marker after site validation is fixed.'
      );
      await solutionsPage.open();
      await solutionsPage.fillEnquiryForm({
        ...testData.validEnquiry,
        employees,
      });
      await solutionsPage.submitEnquiryForm();

      expect(solutionsPage.formSubmitted).toBe(false);
      await expect(solutionsPage.employeesInput).toHaveCSS(
        'border-top-color',
        'rgb(255, 0, 0)'
      );
    });
  }

  test('@TC_CE_08 @Positive accepts a long company name without layout overflow', async () => {
    await solutionsPage.open();
    await solutionsPage.scrollToEnquiryForm();
    const before = await solutionsPage.getCompanyFieldLayout();

    await solutionsPage.fillEnquiryForm({ company: testData.longCompanyName150 });
    await expect(solutionsPage.companyInput).toHaveValue(testData.longCompanyName150);
    const after = await solutionsPage.getCompanyFieldLayout();

    expect(after.inputWidth).toBeCloseTo(before.inputWidth, 1);
    expect(after.inputRight).toBeLessThanOrEqual(after.formRight + 1);
    expect(after.hasDocumentOverflow).toBe(false);
  });

  test('@TC_CE_09 @Positive displays all four onboarding steps in order', async () => {
    await offersPage.open();
    const steps = await offersPage.getOnboardingSteps();

    expect(steps).toHaveLength(4);
    expect(steps.map((step) => step.title)).toEqual(testData.corporateOffers.expectedSteps);
    for (const step of steps) {
      expect(step.description).not.toBe('');
    }
  });

  test('@TC_CE_10 @Positive displays the corporate email and employee benefits', async () => {
    await offersPage.open();
    await offersPage.scrollThroughOffersPage();

    await expect(offersPage.corporateEmailLink).toBeVisible();
    await expect(offersPage.corporateEmailLink).toHaveAttribute(
      'href',
      `mailto:${testData.corporateOffers.contactEmail}`
    );
    await expect(offersPage.discountHeading).toContainText(
      testData.corporateOffers.discountText
    );
    await expect(offersPage.vipBenefitCard).toContainText(testData.corporateOffers.vipText);
  });
});
