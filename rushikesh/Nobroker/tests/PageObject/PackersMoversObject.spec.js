class PackersMoversObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Homepage header & Menu navigation
    this.logInLink = page.getByText(/Log\s*in/i).first();
    this.menuButton = page.getByText('Menu', { exact: true }).first();
    this.packersAndMoversMenuLink = page.locator('a', { hasText: /Packers.*Movers/i }).first();

    // Shifting type tabs
    this.withinCityTab = page.getByText('Within City', { exact: true }).first();
    this.betweenCitiesTab = page.getByText('Between Cities', { exact: true }).first();

    // Within City shifting form fields
    this.selectCityInput = page.locator('input[placeholder="Select your city"]');
    this.shiftingFromInput = page.locator('input[placeholder="Shifting From"]');
    this.shiftingToInput = page.locator('input[placeholder="Shifting To"]');

    // Validation messages for empty pickup & drop fields
    this.pickupLocalityError = page.getByText('Please enter your pickup locality', { exact: false }).first();
    this.destinationLocalityError = page.getByText('Please enter your destination locality', { exact: false }).first();

    // Between Cities shifting form fields
    this.fromCityInput = page.locator('#fromCity');
    this.toCityInput = page.locator('#toCity');
    this.shiftingDateInput = page.locator('input[placeholder="Shifting Date"]');
    this.enabledCalendarDays = page.locator(
      '.react-datepicker__day:not(.react-datepicker__day--disabled):not(.react-datepicker__day--outside-month)'
    );

    // Check Prices CTA & next booking / login step
    this.checkPricesButton = page.locator('#getRealPriceButtonMobile');
    this.nextStepLoginPrompt = page.getByText(/Enter mobile number to continue/i).first();
    this.mobileNumberInput = page.locator('#signUp-phoneNumber');
  }

  /**
   * Returns the city card locator inside the Within City modal.
   */
  cityOptionCard(cityName) {
    return this.page
      .locator('div.flex-col.cursor-pointer', { hasText: new RegExp(`^${cityName}$`, 'i') })
      .first();
  }

  /**
   * Returns a Within City locality suggestion locator matching the given text.
   */
  localitySuggestion(localityText) {
    return this.page
      .locator('div.bg-white.cursor-pointer.overflow-ellipsis', { hasText: new RegExp(localityText, 'i') })
      .first();
  }

  /**
   * Returns a Between Cities city suggestion locator matching the given city name.
   */
  interCitySuggestion(cityName) {
    return this.page
      .locator('ul li.cursor-pointer', { hasText: new RegExp(cityName, 'i') })
      .first();
  }
}

module.exports = { PackersMoversObject };
