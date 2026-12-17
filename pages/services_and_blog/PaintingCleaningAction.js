const { BaseClass } = require('./RushikeshBaseClassLibrary');
const { PaintingCleaningObject } = require('./PaintingCleaningObject');

class PaintingCleaningAction extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Expect} expect
   */
  constructor(page, expect) {
    super(page, expect);
    this.paintingCleaningObj = new PaintingCleaningObject(page);
  }

  /**
   * Updates the active page reference when a tile opens in a new browser tab.
   */
  switchActivePage(activePage) {
    this.page = activePage;
    this.paintingCleaningObj = new PaintingCleaningObject(activePage);
  }

  /**
   * Opens the NoBroker home page.
   */
  async openNoBrokerHomePage(url = 'https://www.nobroker.in/') {
    await this.launchbrowserandgotourl(url);
  }

  /**
   * Clicks the Painting & Cleaning tile on the NoBroker home page and switches to the opened page.
   */
  async openPaintingAndCleaningFromHome() {
    const tile = this.paintingCleaningObj.paintingAndCleaningTile;
    await tile.waitFor({ state: 'visible', timeout: 15000 });
    await tile.scrollIntoViewIfNeeded();
    await tile.hover();
    await this.humanPause(200, 400);

    const [popupPage] = await Promise.all([
      this.page.waitForEvent('popup', { timeout: 5000 }).catch(() => null),
      tile.click(),
    ]);

    const targetPage = popupPage || this.page;
    await targetPage.waitForLoadState('domcontentloaded');
    this.switchActivePage(targetPage);
    await this.humanPause(1000, 1600);
  }

  /**
   * Verifies the Painting & Cleaning page is accessible without requiring user login.
   */
  async verifyPaintingAndCleaningOpenWithoutLogin() {
    await this.expect(this.page).toHaveURL(/nobroker\.in\/home-services/i);
    await this.expect(this.paintingCleaningObj.homeServicesHeading).toBeVisible({ timeout: 15000 });
    await this.expect(this.paintingCleaningObj.logInLink).toBeVisible({ timeout: 15000 });
  }

  /**
   * Opens the Painting & Cleaning landing page directly.
   */
  async openPaintingAndCleaningPage(url = 'https://www.nobroker.in/home-services?nbFr=HOME-TILE-RENT') {
    await this.launchbrowserandgotourl(url);
  }

  /**
   * Selects a city from the city selection modal on Painting & Cleaning.
   */
  async selectCityFromModal(cityName) {
    const cityCard = this.paintingCleaningObj.cityOptionCard(cityName);
    await this.humanClick(cityCard);
    await this.humanPause(1200, 1800);
  }

  /**
   * Verifies that selecting a city updates the page URL and header city pill.
   */
  async verifySelectedCity(citySlug, cityName) {
    await this.page.waitForURL((url) => url.href.toLowerCase().includes(`/home-services-in-${citySlug.toLowerCase()}`), {
      timeout: 25000,
      waitUntil: 'domcontentloaded',
    });
    await this.expect(this.paintingCleaningObj.selectedLocationPill).toContainText(new RegExp(cityName, 'i'), {
      timeout: 15000,
    });
  }

  /**
   * Navigates to the Bathroom Cleaning services page for the selected city.
   */
  async openBathroomCleaningServices(citySlug = 'pune') {
    await this.launchbrowserandgotourl(`https://www.nobroker.in/bathroom-cleaning-services-in-${citySlug}`);
    await this.expect(this.paintingCleaningObj.cleaningPageHeading).toBeVisible({ timeout: 20000 });
    await this.page.waitForLoadState('load').catch(() => {});
    await this.humanPause(800, 1400);
  }

  /**
   * Adds the first available cleaning package option without logging in.
   */
  async addCleaningPackageWithoutLogin() {
    await this.page.waitForTimeout(1500);
    // Dismiss location permission modal if it popped up over the page
    const locPrompt = this.page.getByText('Location permission is off', { exact: false }).first();
    if (await locPrompt.isVisible().catch(() => false)) {
      await this.page.keyboard.press('Escape').catch(() => {});
      await this.page.waitForTimeout(500);
    }
    await this.humanClick(this.paintingCleaningObj.firstAddPackageButton);
    try {
      await this.paintingCleaningObj.modalOptionAddButton.waitFor({ state: 'visible', timeout: 6000 });
    } catch {
      await this.paintingCleaningObj.firstAddPackageButton.evaluate((el) => el.click()).catch(() => {});
      await this.paintingCleaningObj.modalOptionAddButton.waitFor({ state: 'visible', timeout: 12000 });
    }
    await this.expect(this.paintingCleaningObj.proceedButtonInModal).toBeVisible({ timeout: 10000 });
    await this.humanClick(this.paintingCleaningObj.modalOptionAddButton);
    await this.humanPause(800, 1400);
  }

  /**
   * Verifies that package selection triggers the cart/checkout step without prior login.
   */
  async verifyPackageAddedToCartFlow() {
    await this.expect(this.paintingCleaningObj.proceedButtonInModal).toBeVisible({ timeout: 15000 });
  }

  /**
   * Verifies that confirming a booking without logging in is blocked by the mobile number login prompt.
   */
  async verifyBookingCannotConfirmWithoutLogin() {
    await this.expect(this.paintingCleaningObj.loginToContinuePrompt).toBeVisible({ timeout: 15000 });
    await this.expect(this.paintingCleaningObj.mobileNumberInput).toBeVisible({ timeout: 10000 });

    // Attempt to click Continue without entering a phone number / logging in
    await this.humanClick(this.paintingCleaningObj.loginContinueButton);

    // Booking confirmation must remain blocked on the login prompt
    await this.expect(this.paintingCleaningObj.loginToContinuePrompt).toBeVisible({ timeout: 10000 });
    await this.expect(this.page).not.toHaveURL(/checkout|booking-confirmed|payment/i);
  }

  /**
   * Opens View Details on a cleaning service and verifies details, inclusions, and FAQs.
   */
  async openServiceDetailsModal() {
    await this.humanClick(this.paintingCleaningObj.firstViewDetailsButton);
    await this.paintingCleaningObj.citySelectionModal.waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Verifies service details, inclusions, warranty, and FAQs are visible in the details modal.
   */
  async verifyServiceDetailsInclusionsAndFaqs() {
    await this.expect(this.paintingCleaningObj.selectPackageHeading).toBeVisible({ timeout: 10000 });
    await this.expect(this.paintingCleaningObj.pricesHeading).toBeVisible({ timeout: 10000 });
    await this.expect(this.paintingCleaningObj.machineScrubbingInclusion).toBeVisible({ timeout: 10000 });
    await this.expect(this.paintingCleaningObj.warrantyDetails).toBeVisible({ timeout: 10000 });
    await this.expect(this.paintingCleaningObj.faqSectionHeading).toBeVisible({ timeout: 10000 });
  }
}

module.exports = { PaintingCleaningAction };
