const config = require('../../utils/pratikshaConfig');
const PageAction = require('./PratikshaPageAction');

class CorporateSolutionsPage extends PageAction {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.formSubmitted = false;

    this.heroHeading = page.locator('.mainHeadingOFHeroSection');
    this.offeringsHeading = page.locator('.MainHeadingOfEOSFY');
    this.howItWorksHeading = page.locator('.howItsWokHeading');
    this.employeeBenefitsHeading = page.locator('.headingofUBChewr');

    this.formHeading = page.locator('.FormSectionFirstHeading');
    this.formSubHeading = page.locator('.FormSectionSecHeading');
    this.enquiryForm = page.locator('#MainFormId');
    this.nameInput = page.locator('#nameId');
    this.companyInput = page.locator('#CompanyId');
    this.phoneInput = page.locator('#PhoneId');
    this.emailInput = page.locator('#email');
    this.cityDropdown = page.locator('#CityId');
    this.cityOptions = page.locator('#CityId option:not([value="hidden"])');
    this.employeesInput = page.locator('#NameOfNumberOFEmpID');
    this.connectButton = page.locator('button.mainFormSubmitBtn');
  }

  async open() {
    this.formSubmitted = false;
    await this.page.route('**/macros/s/**', async (route) => {
      this.formSubmitted = true;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ result: 'intercepted-by-test' }),
      });
    });
    await this.navigate(config.routes.corporateSolutions);
  }

  async scrollToEnquiryForm() {
    await this.scrollTo(this.formHeading);
    await this.scrollTo(this.enquiryForm);
  }

  getFormFields() {
    return [
      this.nameInput,
      this.companyInput,
      this.phoneInput,
      this.emailInput,
      this.cityDropdown,
      this.employeesInput,
    ];
  }

  async getSupportedCities() {
    await this.scrollToEnquiryForm();
    return (await this.cityOptions.allTextContents()).map((city) => city.trim()).filter(Boolean);
  }

  async selectCity(city) {
    await this.scrollToEnquiryForm();
    await this.selectDropdownOption(this.cityDropdown, city);
  }

  async fillEnquiryForm(data) {
    await this.scrollToEnquiryForm();
    await this.fillFields([
      { locator: this.nameInput, value: data.name },
      { locator: this.companyInput, value: data.company },
      { locator: this.phoneInput, value: data.phone },
      { locator: this.emailInput, value: data.email },
      { locator: this.employeesInput, value: data.employees },
    ]);

    if (data.city !== undefined) {
      await this.selectDropdownOption(this.cityDropdown, data.city);
    }
  }

  async typeInPhoneField(value) {
    await this.scrollToEnquiryForm();
    await this.typeSequentially(this.phoneInput, value);
  }

  async submitEnquiryForm() {
    this.formSubmitted = false;
    await this.submitForm(this.connectButton);
    await this.page.waitForTimeout(500);
  }

  async getCompanyFieldLayout() {
    const inputBox = await this.getBoundingBox(this.companyInput);
    const formBox = await this.getBoundingBox(this.enquiryForm);
    const hasDocumentOverflow = await this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );

    return {
      inputWidth: inputBox ? inputBox.width : 0,
      inputRight: inputBox ? inputBox.x + inputBox.width : 0,
      formRight: formBox ? formBox.x + formBox.width : 0,
      hasDocumentOverflow,
    };
  }
}

module.exports = CorporateSolutionsPage;
