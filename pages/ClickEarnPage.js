const { expect } = require('@playwright/test');
const { BasePage } = require('./MehakBasePage');

const DEFAULT_CLICK_EARN_URL =
  'https://www.nobroker.in/refer-and-earn?nbFr=click_earn_home_pageRENT';

class ClickEarnPage extends BasePage {
  constructor(page) {
    super(page);
    this.url = process.env.CLICK_EARN_URL || DEFAULT_CLICK_EARN_URL;
    this.uploadPhotoButton = page.getByRole('button', { name: 'Upload Photo', exact: true });
    this.ownerDetailsButton = page.getByRole('button', { name: 'Enter Owner Details', exact: true });
    this.dialog = page.getByRole('dialog');
  }

  async open(url = this.url) {
    const response = await this.navigate(url);
    await expect(this.uploadPhotoButton).toBeVisible();
    await this.page.waitForLoadState('load');
    await this.page.waitForTimeout(300);
    await expect(this.page.getByText(/Click a Pic or Refer owner details/i)).toBeVisible();
    return response;
  }

  async openPhotoDialog() {
    await this.uploadPhotoButton.click();
    await expect(this.dialog.getByText(/Upload a picture of TO-LET board/i)).toBeVisible({
      timeout: 15000,
    });
    await expect(this.dialog.locator('#citySelectContainer')).toBeVisible();
  }

  async expectPhotoDialogReady() {
    await expect(this.dialog).toBeVisible();
    await expect(this.citySelector).toBeVisible();
    await expect(this.dialog.getByRole('button', { name: 'Upload Image', exact: true })).toBeVisible();
  }

  get citySelector() {
    return this.dialog.locator('#citySelectContainer');
  }

  get fileInput() {
    return this.dialog.locator('input[type="file"]');
  }

  get submitButton() {
    return this.dialog.getByRole('button', { name: 'Submit', exact: true });
  }

  async selectCity(city) {
    await this.citySelector.click();
    await this.page.getByText(city, { exact: true }).last().click();
  }

  async expectReferralData(city, imageName) {
    await expect(this.citySelector).toContainText(city);
    const selectedFile = await this.fileInput.inputValue();
    expect(selectedFile.endsWith(imageName)).toBe(true);
  }

  async submitReferral() {
    await this.submitButton.click();
  }

  async expectPhotoRequiredValidation() {
    await expect(
      this.dialog.getByText(/choose file to upload|photo.*required|upload.*photo/i),
    ).toBeVisible();
  }

  async expectCityRequiredValidation() {
    await expect(this.dialog.getByText(/please select city|select city/i).last()).toBeVisible();
  }

  async expectReferralNotSubmitted() {
    await expect(this.dialog).toBeVisible();
    await expect(
      this.dialog.getByText(/submitted successfully|referral submitted|thank you/i),
    ).toHaveCount(0);
  }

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
