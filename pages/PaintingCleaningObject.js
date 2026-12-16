class PaintingCleaningObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Homepage entry & authentication indicators
    this.paintingAndCleaningTile = page
      .locator('a[data-nb-ga="PageOpen|Painting_home_tile-rent"], a[href*="/home-services"]')
      .first();
    this.signUpLink = page.getByText(/Sign\s*up/i).first();
    this.logInLink = page.getByText(/Log\s*in/i).first();

    // City selection modal & header location pill
    this.citySelectionModal = page.locator('#modalContent');
    this.selectYourCityHeading = page.getByText('Select Your City', { exact: false }).first();
    this.selectedLocationPill = page
      .locator('[data-testid="address-pill-desktop"], header div[type="button"]')
      .first();
    this.locationPermissionBanner = page.locator('[data-testid="address-sleeve"]');

    // Home services & cleaning category elements
    this.homeServicesHeading = page.getByText('Home Services', { exact: false }).first();
    this.bathroomCleaningCard = page.getByText('Bathroom Cleaning', { exact: true }).first();
    this.cleaningPageHeading = page.locator('h1').first();

    // Package selection & cart action buttons
    this.firstAddPackageButton = page.locator('button', { hasText: /^Add$/i }).first();
    this.modalOptionAddButton = page.locator('#modal-root button', { hasText: /^Add$/i }).first();
    this.proceedButtonInModal = page.locator('#modal-root button', { hasText: /^Proceed$/i }).first();

    // Service details, inclusions, and FAQs modal elements
    this.firstViewDetailsButton = page.getByRole('button', { name: 'View details' }).first();
    this.selectPackageHeading = page.locator('#modalContent').getByText('Select Package', { exact: false });
    this.pricesHeading = page.locator('#modalContent').getByText('Prices', { exact: false });
    this.machineScrubbingInclusion = page.locator('#modalContent').getByText('Machine scrubbing', { exact: false });
    this.warrantyDetails = page.locator('#modalContent').getByText('24 Hrs Service Warranty', { exact: false });
    this.faqSectionHeading = page.locator('#modalContent').getByText('Frequently Asked Questions', { exact: false });
    this.closeModalIcon = page.locator('#modalContent img[alt="close"]').first();

    // Login gate elements shown before booking confirmation
    this.loginToContinuePrompt = page.getByText('Enter mobile number to continue', { exact: false }).first();
    this.mobileNumberInput = page.locator('input[placeholder="Enter Mobile Number"]').first();
    this.loginContinueButton = page.getByRole('button', { name: 'Continue' }).first();
  }

  /**
   * Returns the clickable city card locator inside the city selection modal.
   */
  cityOptionCard(cityName) {
    return this.page.locator('#modalContent div.cursor-pointer', {
      hasText: new RegExp(`^${cityName}$`, 'i'),
    }).first();
  }
}

module.exports = { PaintingCleaningObject };
