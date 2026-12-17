const { expect } = require('@playwright/test');
const { BasePage } = require('./MehakBasePage');

const DEFAULT_CLICK_EARN_URL =
  'https://www.nobroker.in/refer-and-earn?nbFr=click_earn_home_pageRENT';

/**
 * Page Object for the NoBroker Click and Earn referral module.
 * Handles opening the upload dialog, selecting city, attaching photos, and validating errors.
 */
class ClickEarnPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.url = process.env.CLICK_EARN_URL || DEFAULT_CLICK_EARN_URL;
    // Locators using Playwright role-based selectors for resilient action buttons and dialogs
    this.uploadPhotoButton = page.getByRole('button', { name: 'Upload Photo', exact: true });
    this.ownerDetailsButton = page.getByRole('button', { name: 'Enter Owner Details', exact: true });
    this.dialog = page.getByRole('dialog');
  }

  /**
   * Open the Click and Earn landing page and wait for key hero controls.
   * @param {string} [url]
   */
  async open(url = this.url) {
    const response = await this.navigate(url);
    await expect(this.uploadPhotoButton).toBeVisible({ timeout: 15000 });
    await this.page.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
    await expect(this.page.getByText(/Click a Pic or Refer owner details/i)).toBeVisible({ timeout: 15000 });
    return response;
  }

  /**
   * Click "Upload Photo" to open the TO-LET board upload modal dialog.
   */
  async openPhotoDialog() {
    await this.uploadPhotoButton.click();
    await expect(this.dialog.getByText(/Upload a picture of TO-LET board/i)).toBeVisible({
      timeout: 15000,
    });
    await expect(this.dialog.locator('#citySelectContainer')).toBeVisible();
  }

  /**
   * Verify the upload dialog exposes both the city picker and Upload Image button.
   */
  async expectPhotoDialogReady() {
    await expect(this.dialog).toBeVisible();
    await expect(this.citySelector).toBeVisible();
    await expect(this.dialog.getByRole('button', { name: 'Upload Image', exact: true })).toBeVisible();
  }

  /** @returns {import('@playwright/test').Locator} City dropdown container inside dialog */
  get citySelector() {
    return this.dialog.locator('#citySelectContainer');
  }

  /** @returns {import('@playwright/test').Locator} Hidden file input inside dialog */
  get fileInput() {
    return this.dialog.locator('input[type="file"]');
  }

  /** @returns {import('@playwright/test').Locator} Submit button inside dialog */
  get submitButton() {
    return this.dialog.getByRole('button', { name: 'Submit', exact: true });
  }

  /**
   * Open the city dropdown and select the requested city option.
   * @param {string} city
   */
  async selectCity(city) {
    await this.citySelector.click();
    await this.page.getByText(city, { exact: true }).last().click();
  }

  /**
   * Assert the selected city and attached filename match expected data.
   * @param {string} city
   * @param {string} imageName
   */
  async expectReferralData(city, imageName) {
    await expect(this.citySelector).toContainText(city);
    const selectedFile = await this.fileInput.inputValue();
    expect(selectedFile.endsWith(imageName)).toBe(true);
  }

  /**
   * Click the Submit button inside the referral dialog.
   */
  async submitReferral() {
    await this.submitButton.click();
  }

  /**
   * Verify mandatory photo validation message is shown when submitting without an image.
   */
  async expectPhotoRequiredValidation() {
    await expect(
      this.dialog.getByText(/choose file to upload|photo.*required|upload.*photo/i),
    ).toBeVisible();
  }

  /**
   * Verify mandatory city validation message is shown when city is omitted.
   */
  async expectCityRequiredValidation() {
    await expect(this.dialog.getByText(/please select city|select city/i).last()).toBeVisible();
  }

  /**
   * Confirm the dialog stays open and no referral submission confirmation appears.
   */
  async expectReferralNotSubmitted() {
    await expect(this.dialog).toBeVisible();
    await expect(
      this.dialog.getByText(/submitted successfully|referral submitted|thank you/i),
    ).toHaveCount(0);
  }

  /**
   * Generate an in-memory PNG (or oversized buffer) and attach it to the file input.
   * @param {{ name?: string, size?: 'small' | 'large' }} [options]
   */
  async selectImage({ name = 'to-let-board.png', size = 'small' } = {}) {
    const buffer =
      size === 'large'
        ? Buffer.alloc(20 * 1024 * 1024, 1)
        : await this.page.evaluate(async () => {
            const canvas = document.createElement('canvas');
            canvas.width = 2;
            canvas.height = 2;
            const image = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
            return Array.from(new Uint8Array(await image.arrayBuffer()));
          }).then((bytes) => Buffer.from(bytes));

    await this.fileInput.setInputFiles({
      name,
      mimeType: name.toLowerCase().endsWith('.png') ? 'image/png' : 'application/octet-stream',
      buffer,
    });
  }

  /**
   * Intercept and abort POST network requests so negative/form tests never submit live leads.
   */
  async blockSubmissionRequests() {
    await this.page.route('**/*', async (route) => {
      if (route.request().method() === 'POST') {
        await route.abort();
        return;
      }
      await route.continue();
    });
  }
}

module.exports = { DEFAULT_CLICK_EARN_URL, ClickEarnPage };
