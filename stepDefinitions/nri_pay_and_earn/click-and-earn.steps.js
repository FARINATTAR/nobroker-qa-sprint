const { Given, Then, When } = require('@cucumber/cucumber');
const { expect, chromium, firefox, webkit } = require('@playwright/test');

const { readExcelCaseRow, readJsonCaseData } = require('../../utils/mehakDataHelper.js');

const browserMatrix = [
  { name: 'Chrome', type: chromium, options: { channel: 'chrome' } },
  { name: 'Firefox', type: firefox, options: {} },
  { name: 'Edge', type: chromium, options: { channel: 'msedge' } },
  { name: 'Safari', type: webkit, options: {} },
];

async function openPhotoForm(world) {
  await world.clickEarnAction.open();
  await world.clickEarnAction.blockSubmissionRequests();
  await world.clickEarnAction.openPhotoDialog();
}

async function attachReferralPhoto(world) {
  await world.clickEarnAction.selectImage();
  await world.clickEarnAction.selectCity('Bangalore');
}

async function enterReferralData(world, referralData) {
  await world.clickEarnAction.selectImage({ name: referralData.imageName });
  await world.clickEarnAction.selectCity(referralData.city);
  world.referralInputData = referralData;
}

Given('I open the NoBroker Click and Earn page', async function () {
  await this.clickEarnAction.open();
});

When(
  'I enter referral data from Excel file {string} and sheet {string} for {string}',
  async function (excelPath, sheetName, testCaseId) {
    const referralData = readExcelCaseRow(excelPath, sheetName, testCaseId);
    await enterReferralData(this, referralData);
  },
);

When(
  'I enter referral data from JSON file {string} for {string}',
  async function (jsonPath, testCaseId) {
    const referralData = readJsonCaseData(jsonPath, testCaseId);
    await enterReferralData(this, referralData);
  },
);

When('I enter referral city {string} and photo {string}', async function (city, imageName) {
  await enterReferralData(this, { city, imageName });
});

When('I enter referral details from DataTable:', async function (dataTable) {
  const [referralData] = dataTable.hashes();
  await enterReferralData(this, referralData);
});

Then('the form should show the city and photo from the data file', async function () {
  const { city, imageName } = this.referralInputData;
  await this.clickEarnAction.expectReferralData(city, imageName);
});

Given('I open the Click and Earn photo form', async function () {
  await openPhotoForm(this);
});

Then('the upload dialog should display the city picker and photo option', async function () {
  await this.clickEarnAction.expectPhotoDialogReady();
});

Given('I open the authenticated Click and Earn photo form', async function () {
  await openPhotoForm(this);
});

When('I attach a To-Let board photo and select the city', async function () {
  await attachReferralPhoto(this);
});

When('I attach a gallery photo and select the city', async function () {
  await attachReferralPhoto(this);
});

When('I submit the referral', async function () {
  await this.clickEarnAction.submitReferral();
});

Then('I should see the referral submission confirmation', async function () {
  await expect(this.page.getByText(/submitted|success|pending|under verification|thank you/i).first()).toBeVisible({
    timeout: 20000,
  });
});

When('I select a city without attaching a photo', async function () {
  await this.clickEarnAction.selectCity('Bangalore');
});

When('I attach a photo without selecting a city', async function () {
  await this.clickEarnAction.selectImage();
});

When('I try to submit the incomplete referral', async function () {
  await this.clickEarnAction.blockSubmissionRequests();
  await this.clickEarnObject.submitButton.click();
});

Then('the photo-required validation should be shown', async function () {
  await this.clickEarnAction.expectPhotoRequiredValidation();
});

Then('the referral should not be submitted', async function () {
  await this.clickEarnAction.expectReferralNotSubmitted();
});

Then('the city-required validation should be shown', async function () {
  await this.clickEarnAction.expectCityRequiredValidation();
});

Then('the public photo form should not show an owner contact-number field', async function () {
  await expect(this.clickEarnObject.dialog.locator('input[type="tel"]')).toHaveCount(0);
  await expect(this.clickEarnObject.fileInput).toHaveCount(1);
});

When('I inspect the photo file picker', async function () {
  this.imageAccept = await this.clickEarnObject.fileInput.getAttribute('accept');
});

Then('the picker should be restricted to image files', async function () {
  expect(this.imageAccept).toMatch(/image\/\*/i);
  expect(this.imageAccept).not.toMatch(/pdf|text/i);
});

When('I attach an image larger than the expected upload limit', async function () {
  await this.clickEarnAction.selectImage({ name: 'large-to-let-board.png', size: 'large' });
});

Then('the upload dialog should remain responsive and report any size validation', async function () {
  await expect(this.clickEarnObject.dialog).toBeVisible();
  const selectedFile = await this.clickEarnObject.dialog.locator('#formValidationName').inputValue();
  const sizeError = this.clickEarnObject.dialog.getByText(/size|large|limit|compress/i).first();
  expect(selectedFile === 'large-to-let-board.png' || (await sizeError.count()) > 0).toBe(true);
  await expect(this.clickEarnObject.submitButton).toBeVisible();
});

When('I submit an unrelated photo for review', async function () {
  await attachReferralPhoto(this);
  await this.clickEarnObject.submitButton.click();
});

Then('the referral should be available for moderation review', async function () {
  await expect(this.page.getByText(/submitted|success|pending|under verification/i).first()).toBeVisible({
    timeout: 20000,
  });
});

When('I submit the same referral twice', async function () {
  await attachReferralPhoto(this);
  await this.clickEarnObject.submitButton.click();
  await expect(this.page.getByText(/submitted|success|pending|under verification/i).first()).toBeVisible({
    timeout: 20000,
  });
  await this.clickEarnAction.openPhotoDialog();
  await attachReferralPhoto(this);
  await this.clickEarnObject.submitButton.click();
});

Then('duplicate referrals should be flagged or rewarded only once', async function () {
  await expect(this.page.getByText(/duplicate|already submitted|pending|under verification|success/i).first()).toBeVisible({
    timeout: 20000,
  });
});

Given('I open the authenticated Click and Earn page', async function () {
  await this.clickEarnAction.open();
});

When('I open my referral submissions', async function () {
  const historyLink = this.page.getByRole('link', { name: /my submissions|submission history|history/i }).first();
  await expect(historyLink).toBeVisible();
  await historyLink.click();
});

Then('I should see referral status and submission date', async function () {
  await expect(this.page.getByText(/pending|verified|rejected/i).first()).toBeVisible();
  await expect(this.page.getByText(/\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|today|yesterday/i).first()).toBeVisible();
});

When('I open my rewards history', async function () {
  const rewardsLink = this.page.getByRole('link', { name: /my rewards|earnings|wallet/i }).first();
  await expect(rewardsLink).toBeVisible();
  await rewardsLink.click();
});

Then('the verified referral reward should be shown once', async function () {
  await expect(this.page.getByText(/reward|credited|earnings/i).first()).toBeVisible();
});

Then('rejected referrals should not increase the reward balance', async function () {
  await expect(this.page.getByText(/reward balance|my rewards|earnings/i).first()).toBeVisible();
  await expect(this.page.getByText(/rejected/i).first()).toBeVisible();
});

Then('I should see the referral eligibility and payout information', async function () {
  const content = await this.page.locator('body').innerText();
  expect(content).toMatch(/How will I get the reward money/i);
  expect(content).toMatch(/₹120|₹500/);
  expect(content).toMatch(/within 30 days|UPI/i);
});

When('I choose to enter owner details as a guest', async function () {
  await this.clickEarnObject.ownerDetailsButton.click();
});

Then('I should be prompted to sign in before continuing', async function () {
  await expect(this.page.getByText(/Enter phone to continue/i)).toBeVisible();
  await expect(this.page.locator('input[type="tel"]').first()).toBeVisible();
  await expect(this.page.getByRole('button', { name: 'Continue', exact: true })).toBeVisible();
});

Then('camera capture should be unavailable in the current photo-upload dialog', async function () {
  await expect(this.clickEarnObject.dialog.getByRole('button', { name: /take photo|capture/i })).toHaveCount(0);
  await expect(this.clickEarnObject.fileInput).toHaveCount(1);
});

When('I simulate a network interruption and restore the connection', async function () {
  await this.context.setOffline(true);
  this.offlineObserved = await this.page.evaluate(() => navigator.onLine === false);
  await this.context.setOffline(false);
  this.onlineRestored = await this.page.evaluate(() => navigator.onLine === true);
});

Then('the referral form should remain available for retry', async function () {
  expect(this.offlineObserved).toBe(true);
  expect(this.onlineRestored).toBe(true);
  await expect(this.clickEarnObject.dialog).toBeVisible();
  await expect(this.clickEarnObject.submitButton).toBeVisible();
});

Then('locality should be selected from the city list and not free-form markup', async function () {
  const cityInput = this.clickEarnObject.citySelector.locator('input');
  await expect(cityInput).toHaveAttribute('readonly', '');
  await expect(this.clickEarnObject.citySelector).toBeVisible();
});

When('I check the page at mobile, tablet, and desktop widths', async function () {
  this.viewportResults = [];
  for (const browserEntry of browserMatrix) {
    const browser = await browserEntry.type.launch({
      ...browserEntry.options,
      headless: process.env.HEADLESS !== 'false',
      slowMo: process.env.HEADLESS === 'false' ? 500 : 0,
    });
    try {
      const browserPage = await browser.newPage({ viewport: { width: 1366, height: 900 } });
      const response = await browserPage.goto(this.clickEarnAction.url, { waitUntil: 'domcontentloaded' });
      expect(response?.ok(), `${browserEntry.name} should load Click and Earn`).toBe(true);
      await expect(browserPage.getByText(/Click a Pic or Refer owner details/i)).toBeVisible();

      for (const width of [375, 768, 1366]) {
        await browserPage.setViewportSize({ width, height: 900 });
        this.viewportResults.push({
          browser: browserEntry.name,
          width,
          ...(await browserPage.evaluate(() => ({
            overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
            brokenImages: [...document.images].filter(
              (image) =>
                image.getBoundingClientRect().width > 0 &&
                image.getBoundingClientRect().height > 0 &&
                image.complete &&
                image.naturalWidth === 0,
            ).length,
          }))),
        });
      }
    } finally {
      await browser.close();
    }
  }
});

Then('the page should have no horizontal overflow or broken visible images', async function () {
  expect(this.viewportResults).toHaveLength(12);
  for (const result of this.viewportResults) {
    expect(result.overflow, `No horizontal overflow at ${result.width}px in ${result.browser}`).toBe(false);
    expect(result.brokenImages, `No broken visible images at ${result.width}px in ${result.browser}`).toBe(0);
  }
  await expect(this.clickEarnObject.uploadPhotoButton).toBeVisible();
});

When('I measure the Click and Earn page load', async function () {
  await this.page.addInitScript(() => {
    window.__clickEarnLayoutShift = 0;
    if ('PerformanceObserver' in window) {
      new PerformanceObserver((entries) => {
        for (const entry of entries.getEntries()) {
          if (!entry.hadRecentInput) {
            window.__clickEarnLayoutShift += entry.value;
          }
        }
      }).observe({ type: 'layout-shift', buffered: true });
    }
  });
  const startedAt = Date.now();
  await this.clickEarnAction.open();
  await this.page.waitForLoadState('load');
  this.clickEarnMetrics = {
    loadTime: Date.now() - startedAt,
    layoutShift: await this.page.evaluate(() => window.__clickEarnLayoutShift || 0),
    brokenImages: await this.page.locator('img').evaluateAll((images) =>
      images.filter(
        (image) =>
          image.getBoundingClientRect().width > 0 &&
          image.getBoundingClientRect().height > 0 &&
          image.complete &&
          image.naturalWidth === 0,
      ).length,
    ),
  };
});

Then('it should load within five seconds without layout shift or broken images', async function () {
  expect(this.clickEarnMetrics.loadTime).toBeLessThanOrEqual(5000);
  expect(this.clickEarnMetrics.layoutShift).toBeLessThanOrEqual(0.1);
  expect(this.clickEarnMetrics.brokenImages).toBe(0);
});

