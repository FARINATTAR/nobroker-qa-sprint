const { BaseClass } = require('../BaseClass/BaseClassLibrary.spec');
const { PackersMoversObject } = require('../PageObject/PackersMoversObject.spec');

class PackersMoversAction extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Expect} expect
   */
  constructor(page, expect) {
    super(page, expect);
    this.packersMoversObj = new PackersMoversObject(page);
  }

  /**
   * Updates the active page reference when a menu link opens in a new browser tab.
   */
  switchActivePage(activePage) {
    this.page = activePage;
    this.packersMoversObj = new PackersMoversObject(activePage);
  }

  /**
   * Opens the NoBroker home page.
   */
  async openNoBrokerHomePage(url = 'https://www.nobroker.in/') {
    await this.launchbrowserandgotourl(url);
  }

  /**
   * Verifies that the Login option is visible, confirming guest (logged-out) state.
   */
  async verifyUserNotLoggedIn() {
    await this.expect(this.packersMoversObj.logInLink).toBeVisible({ timeout: 15000 });
  }

  /**
   * Opens Menu in the top-right corner and navigates to Packers and Movers.
   */
  async navigateToPackersAndMoversViaMenu() {
    await this.humanClick(this.packersMoversObj.menuButton);
    const link = this.packersMoversObj.packersAndMoversMenuLink;
    await link.waitFor({ state: 'visible', timeout: 15000 });
    await link.scrollIntoViewIfNeeded();
    await this.humanPause(200, 400);

    const [popupPage] = await Promise.all([
      this.page.waitForEvent('popup', { timeout: 5000 }).catch(() => null),
      link.click(),
    ]);

    const targetPage = popupPage || this.page;
    await targetPage.waitForLoadState('domcontentloaded');
    this.switchActivePage(targetPage);
    await this.humanPause(1000, 1500);
  }

  /**
   * Opens the Packers and Movers page directly and waits for form hydration.
   */
  async openPackersAndMoversDirectly(url = 'https://www.nobroker.in/packers-and-movers') {
    await this.launchbrowserandgotourl(url);
    await this.expect(this.packersMoversObj.withinCityTab).toBeVisible({ timeout: 20000 });
    await this.page.waitForLoadState('load').catch(() => {});
    await this.humanPause(800, 1400);
  }

  /**
   * Verifies the Packers and Movers page and shifting form are displayed without forcing login.
   */
  async verifyPackersAndMoversPageAndFormVisible() {
    await this.expect(this.page).toHaveURL(/nobroker\.in\/packers-and-movers/i);
    await this.expect(this.packersMoversObj.withinCityTab).toBeVisible({ timeout: 15000 });
    await this.expect(this.packersMoversObj.betweenCitiesTab).toBeVisible({ timeout: 15000 });
    await this.expect(this.packersMoversObj.checkPricesButton).toBeVisible({ timeout: 15000 });
  }

  /**
   * Selects the Within City shifting tab.
   */
  async selectWithinCityShifting() {
    await this.humanClick(this.packersMoversObj.withinCityTab);
  }

  /**
   * Clicks Select City and chooses the requested city for Within City shifting.
   */
  async selectWithinCityName(cityName) {
    await this.humanClick(this.packersMoversObj.selectCityInput);
    const cityCard = this.packersMoversObj.cityOptionCard(cityName);
    await this.humanClick(cityCard);
    await this.expect(this.packersMoversObj.selectCityInput).toHaveValue(new RegExp(cityName, 'i'), {
      timeout: 10000,
    });
  }

  /**
   * Enters the pickup locality in Shifting From and picks the matching suggestion.
   */
  async enterPickupLocality(locality) {
    await this.humanType(this.packersMoversObj.shiftingFromInput, locality, 65);
    const suggestion = this.packersMoversObj.localitySuggestion(locality);
    await suggestion.waitFor({ state: 'visible', timeout: 15000 });
    await this.humanClick(suggestion);
    await this.expect(this.packersMoversObj.shiftingFromInput).toHaveValue(new RegExp(locality, 'i'));
  }

  /**
   * Enters the drop locality in Shifting To and picks the matching suggestion.
   */
  async enterDropLocality(locality) {
    await this.humanType(this.packersMoversObj.shiftingToInput, locality, 65);
    const suggestion = this.packersMoversObj.localitySuggestion(locality);
    await suggestion.waitFor({ state: 'visible', timeout: 15000 });
    await this.humanClick(suggestion);
    await this.expect(this.packersMoversObj.shiftingToInput).toHaveValue(new RegExp(locality, 'i'));
  }

  /**
   * Selects the Between Cities shifting tab.
   */
  async selectBetweenCitiesShifting() {
    await this.humanClick(this.packersMoversObj.betweenCitiesTab);
    await this.expect(this.packersMoversObj.fromCityInput).toBeVisible({ timeout: 10000 });
  }

  /**
   * Enters and selects From City and To City for Between Cities shifting.
   */
  async selectBetweenCitiesRoute(fromCity, toCity) {
    await this.humanType(this.packersMoversObj.fromCityInput, fromCity, 65);
    const fromOption = this.packersMoversObj.interCitySuggestion(fromCity);
    await fromOption.waitFor({ state: 'visible', timeout: 15000 });
    await this.humanClick(fromOption);
    await this.expect(this.packersMoversObj.fromCityInput).toHaveValue(new RegExp(fromCity, 'i'));

    await this.humanType(this.packersMoversObj.toCityInput, toCity, 65);
    const toOption = this.packersMoversObj.interCitySuggestion(toCity);
    await toOption.waitFor({ state: 'visible', timeout: 15000 });
    await this.humanClick(toOption);
    await this.expect(this.packersMoversObj.toCityInput).toHaveValue(new RegExp(toCity, 'i'));
  }

  /**
   * Selects an available shifting date if the Shifting Date picker is displayed.
   */
  async selectShiftingDateIfVisible() {
    if (await this.packersMoversObj.shiftingDateInput.isVisible().catch(() => false)) {
      await this.humanClick(this.packersMoversObj.shiftingDateInput);
      const dayCount = await this.packersMoversObj.enabledCalendarDays.count();
      if (dayCount > 0) {
        const targetDay = this.packersMoversObj.enabledCalendarDays.nth(dayCount > 2 ? 2 : 0);
        await this.humanClick(targetDay);
        const dateValue = await this.packersMoversObj.shiftingDateInput.inputValue();
        this.expect(dateValue.length).toBeGreaterThan(0);
      }
    }
  }

  /**
   * Clicks the Check Prices button.
   */
  async clickCheckPrices() {
    await this.humanClick(this.packersMoversObj.checkPricesButton);
  }

  /**
   * Verifies that submitting valid shifting details moves to the next booking/login step.
   */
  async verifyMovedToNextStep() {
    await this.page.waitForURL((url) => url.href.includes('loginThroughCheckPrices=true'), {
      timeout: 20000,
      waitUntil: 'domcontentloaded',
    });
    await this.expect(this.packersMoversObj.nextStepLoginPrompt).toBeVisible({ timeout: 15000 });
    await this.expect(this.packersMoversObj.mobileNumberInput).toBeVisible({ timeout: 10000 });
  }

  /**
   * Verifies validation errors appear for empty pickup & drop fields and user does not proceed.
   */
  async verifyEmptyPickupAndDropValidation() {
    await this.expect(this.packersMoversObj.pickupLocalityError).toBeVisible({ timeout: 10000 });
    await this.expect(this.packersMoversObj.destinationLocalityError).toBeVisible({ timeout: 10000 });
    await this.expect(this.page).not.toHaveURL(/loginThroughCheckPrices=true/i);
  }
}

module.exports = { PackersMoversAction };
