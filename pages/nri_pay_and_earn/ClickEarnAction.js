const { expect } = require('@playwright/test');
const { BasePage } = require('./MehakBasePage');
const { DEFAULT_CLICK_EARN_URL, ClickEarnObject } = require('./ClickEarnObject');

/**
 * Page Actions for the NoBroker Click and Earn referral module.
 * Handles opening the upload dialog, selecting city, attaching photos, and validating errors.
 */
class ClickEarnAction extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.clickEarnObject = new ClickEarnObject(page);
    this.url = this.clickEarnObject.url;
  }

  /**
   * Open the Click and Earn landing page and wait for key hero controls.
   * @param {string} [url]
   */
  async open(url = this.clickEarnObject.url) {
    const response = await this.navigate(url);
    await expect(this.clickEarnObject.uploadPhotoButton).toBeVisible({ timeout: 15000 });
    await this.page.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
    await expect(this.clickEarnObject.heroInstructionText).toBeVisible({ timeout: 15000 });
    return response;
  }

  /**
   * Click "Upload Photo" to open the TO-LET board upload modal dialog.
   */
  async openPhotoDialog() {
    await this.clickEarnObject.uploadPhotoButton.click();
    await expect(this.clickEarnObject.dialogHeadingText).toBeVisible({
      timeout: 15000,
    });
    await expect(this.clickEarnObject.citySelector).toBeVisible();
  }

  /**
   * Verify the upload dialog exposes both the city picker and Upload Image button.
   */
  async expectPhotoDialogReady() {
    await expect(this.clickEarnObject.dialog).toBeVisible();
    await expect(this.clickEarnObject.citySelector).toBeVisible();
    await expect(this.clickEarnObject.uploadImageButton).toBeVisible();
  }

  /**
   * Open the city dropdown and select the requested city option.
   * @param {string} city
   */
  async selectCity(city) {
    await this.clickEarnObject.citySelector.click();
    await this.clickEarnObject.cityOption(city).click();
  }

  /**
   * Assert the selected city and attached filename match expected data.
   * @param {string} city
   * @param {string} imageName
   */
  async expectReferralData(city, imageName) {
    await expect(this.clickEarnObject.citySelector).toContainText(city);
    const selectedFile = await this.clickEarnObject.fileInput.inputValue();
    expect(selectedFile.endsWith(imageName)).toBe(true);
  }

  /**
   * Click the Submit button inside the referral dialog.
   */
  async submitReferral() {
    await this.clickEarnObject.submitButton.click();
  }

  /**
   * Verify mandatory photo validation message is shown when submitting without an image.
   */
  async expectPhotoRequiredValidation() {
    await expect(this.clickEarnObject.photoRequiredError).toBeVisible();
  }

  /**
   * Verify mandatory city validation message is shown when city is omitted.
   */
  async expectCityRequiredValidation() {
    await expect(this.clickEarnObject.cityRequiredError).toBeVisible();
  }

  /**
   * Confirm the dialog stays open and no referral submission confirmation appears.
   */
  async expectReferralNotSubmitted() {
    await expect(this.clickEarnObject.dialog).toBeVisible();
    await expect(this.clickEarnObject.submissionSuccessText).toHaveCount(0);
  }

  /**
   * Generate an in-memory PNG (or oversized buffer) and attach it to the file input.
   * @param {{ name?: string, size?: 'small' | 'large' }} [options]
   */
  async selectImage({ name = 'to-let-board.png', size = 'small' } = {}) {
    const buffer =
      size === 'large'
        ? Buffer.alloc(20 * 1024 * 1024, 1)
        : await this.page
            .evaluate(async () => {
              const canvas = document.createElement('canvas');
              canvas.width = 2;
              canvas.height = 2;
              const image = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
              return Array.from(new Uint8Array(await image.arrayBuffer()));
            })
            .then((bytes) => Buffer.from(bytes));

    await this.clickEarnObject.fileInput.setInputFiles({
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

module.exports = { DEFAULT_CLICK_EARN_URL, ClickEarnAction };
