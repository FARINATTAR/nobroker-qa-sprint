const DEFAULT_CLICK_EARN_URL =
  'https://www.nobroker.in/refer-and-earn?nbFr=click_earn_home_pageRENT';

/**
 * Page Object for NoBroker Click and Earn (Locators only).
 */
class ClickEarnObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.url = process.env.CLICK_EARN_URL || DEFAULT_CLICK_EARN_URL;

    // Hero action buttons and modal dialog container
    this.uploadPhotoButton = page.getByRole('button', { name: 'Upload Photo', exact: true });
    this.ownerDetailsButton = page.getByRole('button', { name: 'Enter Owner Details', exact: true });
    this.heroInstructionText = page.getByText(/Click a Pic or Refer owner details/i);
    this.dialog = page.getByRole('dialog');

    // Inside-dialog controls and validation messages
    this.dialogHeadingText = this.dialog.getByText(/Upload a picture of TO-LET board/i);
    this.citySelector = this.dialog.locator('#citySelectContainer');
    this.uploadImageButton = this.dialog.getByRole('button', { name: 'Upload Image', exact: true });
    this.fileInput = this.dialog.locator('input[type="file"]');
    this.submitButton = this.dialog.getByRole('button', { name: 'Submit', exact: true });
    this.photoRequiredError = this.dialog.getByText(
      /choose file to upload|photo.*required|upload.*photo/i,
    );
    this.cityRequiredError = this.dialog.getByText(/please select city|select city/i).last();
    this.submissionSuccessText = this.dialog.getByText(
      /submitted successfully|referral submitted|thank you/i,
    );
  }

  /**
   * Resolve a city dropdown option by visible name.
   * @param {string} city
   * @returns {import('@playwright/test').Locator}
   */
  cityOption(city) {
    return this.page.getByText(city, { exact: true }).last();
  }
}

module.exports = { DEFAULT_CLICK_EARN_URL, ClickEarnObject };
