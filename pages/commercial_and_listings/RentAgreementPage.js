const config = require('../../utils/pratikshaConfig');
const PageAction = require('./PratikshaPageAction');

class RentAgreementPage extends PageAction {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.cityPopupHeading = page.getByText('Select your property City', { exact: true });
    this.citySearchInput = page.getByPlaceholder('Type city name');
    this.startCreatingButton = page
      .locator('button')
      .filter({ hasText: /Start Creating Agreement/i })
      .first();
    this.loginPhoneInput = page.locator('#signUp-phoneNumber');
    this.faqQuestionHeaders = page
      .locator('div.flex.items-center.justify-between.cursor-pointer')
      .filter({ hasText: /\?/ });

    // Rent Agreement Cost Calculator locators
    this.rentInput = page.locator('#stamp-duty-rent-desktop');
    this.depositInput = page.locator('#stamp-duty-deposit-desktop');
    this.calculatorCard = page
      .locator('div')
      .filter({ has: page.getByText('Total Rent Agreement amount') })
      .filter({ has: this.rentInput })
      .last();
    this.createAgreementButton = this.calculatorCard
      .locator('button', { hasText: /^Create Agreement$/i })
      .first();
  }

  async openMainPage() {
    await this.navigate(config.routes.rentalAgreement);
    await this.page.waitForLoadState('load').catch(() => {});

    const popupVisible = await this.cityPopupHeading
      .waitFor({ state: 'visible', timeout: 8000 })
      .then(() => true)
      .catch(() => false);

    if (!popupVisible) {
      await this.page.reload({ waitUntil: 'load', timeout: config.timeouts.navigation }).catch(() => {});
      await this.cityPopupHeading.waitFor({
        state: 'visible',
        timeout: config.timeouts.defaultAction,
      });
    }
    await this.citySearchInput.waitFor({ state: 'visible', timeout: config.timeouts.defaultAction });
  }

  async openCityPage(route) {
    await this.navigate(route);
    await this.page.waitForLoadState('load').catch(() => {});
  }

  async selectCityFromPopup(cityName) {
    await this.cityPopupHeading.waitFor({
      state: 'visible',
      timeout: config.timeouts.defaultAction,
    });
    const cityUrlPattern = new RegExp(`/rental-agreement-in-${cityName.toLowerCase()}`, 'i');
    const cityTile = this.page
      .getByText(cityName, { exact: true })
      .filter({ visible: true })
      .first();
    await this.click(cityTile);

    const navigated = await this.page
      .waitForURL(cityUrlPattern, { timeout: 5000 })
      .then(() => true)
      .catch(() => false);

    if (!navigated && (await this.citySearchInput.isVisible().catch(() => false))) {
      await this.click(cityTile);
      await this.page.waitForURL(cityUrlPattern, { timeout: config.timeouts.navigation });
    }
    await this.page.waitForLoadState('load').catch(() => {});
  }

  async clickStartCreatingAgreement() {
    await this.click(this.startCreatingButton);
    const opened = await this.loginPhoneInput
      .waitFor({ state: 'visible', timeout: 4000 })
      .then(() => true)
      .catch(() => false);

    if (!opened) {
      await this.click(this.startCreatingButton);
      await this.loginPhoneInput.waitFor({
        state: 'visible',
        timeout: config.timeouts.defaultAction,
      });
    }
  }

  async getPageBodyText() {
    return (await this.page.locator('body').innerText()).trim();
  }

  async fillCostCalculator({ monthlyRent, depositAmount, duration }) {
    await this.scrollTo(this.calculatorCard);

    for (let attempt = 0; attempt < 3; attempt += 1) {
      if (monthlyRent !== undefined && monthlyRent !== '') {
        await this.fillInput(this.rentInput, monthlyRent);
      }
      if (depositAmount !== undefined && depositAmount !== '') {
        await this.fillInput(this.depositInput, depositAmount);
      }
      if (duration !== undefined && duration !== '') {
        const durationOption = this.calculatorCard.getByText(duration, { exact: true }).first();
        await this.click(durationOption);
      }
      await this.page.waitForTimeout(800);

      const rentMatches =
        monthlyRent === undefined ||
        monthlyRent === '' ||
        (await this.rentInput.inputValue().catch(() => '')) === String(monthlyRent);
      const depositMatches =
        depositAmount === undefined ||
        depositAmount === '' ||
        (await this.depositInput.inputValue().catch(() => '')) === String(depositAmount);
      const expectsPositive = Number(monthlyRent) > 0;
      const calculated = !expectsPositive || (await this.getTotalAgreementAmount()) > 0;

      if (rentMatches && depositMatches && calculated) {
        break;
      }
    }
  }

  async typeInRentField(value) {
    await this.scrollTo(this.calculatorCard);
    await this.fillInput(this.rentInput, '');
    await this.typeSequentially(this.rentInput, value);
    await this.page.waitForTimeout(300);
  }

  async getTotalAgreementAmount() {
    const text = await this.calculatorCard.innerText();
    const match = text.match(/Total Rent Agreement amount\s*\n\s*(₹\s*[\d,]+)/i);
    if (!match) {
      return 0;
    }
    const digits = match[1].replace(/[^\d]/g, '');
    return digits ? Number(digits) : 0;
  }

  async testFaqAccordionAndGetText() {
    const count = await this.faqQuestionHeaders.count();
    if (count < 2) {
      throw new Error(`Expected at least 2 FAQ items, found ${count}`);
    }

    const firstHeader = this.faqQuestionHeaders.nth(0);
    const secondHeader = this.faqQuestionHeaders.nth(1);

    await this.scrollTo(firstHeader);
    const firstBefore = (await firstHeader.locator('..').innerText()).trim();
    await this.click(firstHeader);
    await this.page.waitForTimeout(300);
    const firstAfter = (await firstHeader.locator('..').innerText()).trim();

    await this.click(secondHeader);
    await this.page.waitForTimeout(300);
    const secondAfter = (await secondHeader.locator('..').innerText()).trim();

    const allFaqTexts = [];
    for (let i = 0; i < count; i += 1) {
      const header = this.faqQuestionHeaders.nth(i);
      const text = (await header.locator('..').innerText()).trim();
      allFaqTexts.push(text);
    }

    return {
      firstExpanded: firstAfter.length >= firstBefore.length,
      secondExpandedText: secondAfter,
      combinedText: allFaqTexts.join('\n'),
    };
  }
}

module.exports = RentAgreementPage;
