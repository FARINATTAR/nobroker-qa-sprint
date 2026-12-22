const { Given, Then, When } = require('@cucumber/cucumber');
const { expect, chromium, firefox, webkit } = require('@playwright/test');
const { readCombinedCaseData } = require('../../utils/mehakDataHelper.js');

const testName = process.env.NRI_TEST_NAME || 'Rahul Sharma';
const testPhone = process.env.NRI_TEST_PHONE || '2025550123';
const testEmail = process.env.NRI_TEST_EMAIL || 'qa.nri@example.com';

async function enterAndRememberEnquiry(world, enquiryData) {
  await world.nriServicesAction.fillEnquiry(enquiryData);
  world.nriEnquiryData = enquiryData;
}

Given('I open the NoBroker NRI services page', async function () {
  await this.nriServicesAction.open();
  await expect(this.page.getByRole('heading', { name: 'NRI Services in India', exact: true })).toBeVisible();
});

When('I enter static NRI enquiry details', async function () {
  await enterAndRememberEnquiry(this, {
    name: 'Mahek Static',
    phone: '2025550136',
    email: 'mahek.static@example.com',
    service: 'To RENT Out your property',
  });
});

When(
  'I enter NRI enquiry details from Excel file {string} sheet {string} and JSON file {string} for {string}',
  async function (excelPath, sheetName, jsonPath, testCaseId) {
    const enquiryData = readCombinedCaseData(excelPath, sheetName, jsonPath, testCaseId);
    await enterAndRememberEnquiry(this, enquiryData);
  },
);

When(
  'I enter NRI enquiry details {string}, {string}, {string}, {string}',
  async function (name, phone, email, service) {
    await enterAndRememberEnquiry(this, { name, phone, email, service });
  },
);

When('I enter NRI enquiry details from DataTable:', async function (dataTable) {
  const [enquiryData] = dataTable.hashes();
  await enterAndRememberEnquiry(this, enquiryData);
});

When('I enter dynamically generated NRI enquiry details', async function () {
  const uniqueId = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  await enterAndRememberEnquiry(this, {
    name: `NRI User ${uniqueId}`,
    phone: '2025550177',
    email: `nri.${uniqueId}@example.com`,
    service: 'To RENT Out your property',
  });
});

Then('the NRI enquiry form should contain those details', async function () {
  await this.nriServicesAction.expectEnquiryValues(this.nriEnquiryData);
});

Then('I should see the NRI overview, services, testimonials, and FAQs', async function () {
  await expect(this.page.getByRole('heading', { name: 'NRI Services in India - Legal, Tax, Property & Rental Agreement Services' })).toBeVisible();
  await expect(this.page.getByRole('heading', { name: 'Popular Services NRIs Count On' })).toBeVisible();
  await expect(this.page.getByRole('heading', { name: 'Testimonials', exact: true })).toBeVisible();
  await expect(this.page.getByRole('heading', { name: 'Frequently Asked Questions', exact: true })).toBeVisible();
});

When('I open the {string} service link', async function (serviceName) {
  await this.nriServicesAction.openService(serviceName);
  this.page = this.nriServicesAction.page;
});

Then('the destination should show the matching {string} heading', async function (heading) {
  const headingPatterns = {
    'Rental Agreement': /rental agreement/i,
    'NRI Legal Services': /nri legal services/i,
    'NRI Tax Filing': /nri tax filing/i,
  };
  const pattern = headingPatterns[heading];
  if (!pattern) {
    throw new Error(`No expected heading is configured for "${heading}"`);
  }
  await expect(this.page.getByRole('heading', { name: pattern }).first()).toBeVisible();
});

Then('the Property Inspections card should be visible', async function () {
  await expect(this.page.getByRole('heading', { name: 'Property Inspections', exact: true })).toBeVisible();
});

When('I submit a valid NRI enquiry as a property owner', async function () {
  await this.nriServicesAction.fillEnquiry({
    name: testName,
    phone: testPhone,
    email: testEmail,
    service: 'To RENT Out your property',
  });
  await this.nriServicesAction.submitEnquiry();
});

When('I submit a valid NRI enquiry for {string}', async function (service) {
  await this.nriServicesAction.fillEnquiry({
    name: testName,
    phone: testPhone,
    email: testEmail,
    service,
  });
  await this.nriServicesAction.submitEnquiry();
});

Then('I should see a submission or verification confirmation', async function () {
  await this.nriServicesAction.expectSubmissionConfirmation();
});

When('I submit the enquiry form with all fields empty', async function () {
  await this.nriServicesAction.submitEnquiry();
});

Then('the form should remain on the page and show required-field validation', async function () {
  expect(new URL(this.page.url()).pathname).toContain('/nri');
  expect(await this.page.locator('input:invalid').count()).toBeGreaterThan(0);
});

When('I submit the enquiry form with an invalid phone number', async function () {
  await this.page.route('**/*', async (route) => {
    if (route.request().method() === 'POST') {
      await route.abort();
      return;
    }
    await route.continue();
  });
  await this.nriServicesAction.fillEnquiry({
    name: testName,
    phone: '12ab5',
    email: testEmail,
    service: 'To RENT Out your property',
  });
  await this.nriServicesAction.submitEnquiry();
});

Then('the phone number should be rejected without sending a lead request', async function () {
  const invalidMessage = this.page.getByText(/valid phone|invalid phone|enter.*phone|phone.*valid|invalid number/i).first();
  await expect(invalidMessage).toBeVisible({ timeout: 5000 });
  expect(new URL(this.page.url()).pathname).toContain('/nri');
});

When('I inspect the country-code selector', async function () {
  this.countryOptions = await this.nriServicesAction.getCountryOptions();
});

Then('I should be able to select the United Kingdom code {string}', async function (dialCode) {
  expect(this.countryOptions.join(' ')).toContain(dialCode);
  await this.nriServicesAction.chooseCountry('United Kingdom', 'gb');
  await expect(this.nriServicesObject.countrySelector).toHaveAttribute('title', 'United Kingdom');
});

Then('the selector should also include {string} and {string}', async function (firstCode, secondCode) {
  const options = this.countryOptions.join(' ');
  expect(options).toContain(firstCode);
  expect(options).toContain(secondCode);
});

Then('I should see the rental agreement process and document requirements', async function () {
  await expect(this.page.getByRole('heading', { name: /online rental agreement services for nris/i })).toBeVisible();
  await expect(this.page.getByText(/Power of Attorney/i).first()).toBeVisible();
  await expect(this.page.getByText(/address proof/i).first()).toBeVisible();
  await expect(this.page.getByText(/photographs/i).first()).toBeVisible();
  await expect(this.nriServicesObject.nameInput).toBeVisible();
  await expect(this.nriServicesObject.phoneInput).toBeVisible();
});

Then('I should see the NRI tax filing features', async function () {
  await expect(this.page.getByRole('heading', { name: /nri tax filing services/i }).first()).toBeVisible();
  const content = await this.page.locator('body').innerText();
  expect(content).toMatch(/DTAA/i);
  expect(content).toMatch(/\bTDS\b/i);
  expect(content).toMatch(/\bITR\b/i);
  await expect(this.nriServicesObject.nameInput).toBeVisible();
});

When('I view the NRI page at 375px and 768px widths', async function () {
  this.viewportOverflow = {};
  for (const width of [375, 768]) {
    await this.page.setViewportSize({ width, height: 900 });
    await this.page.waitForTimeout(300);
    this.viewportOverflow[width] = await this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
  }
});

Then('the content should fit without horizontal overflow', async function () {
  expect(this.viewportOverflow[375]).toBe(false);
  expect(this.viewportOverflow[768]).toBe(false);
  await expect(this.nriServicesObject.nameInput).toBeVisible();
  await expect(this.nriServicesObject.submitButton).toBeVisible();
});

When('I open the NRI page in Chrome, Firefox, Edge, and Safari', async function () {
  const browserMatrix = [
    { name: 'Chrome', type: chromium, options: { channel: 'chrome' } },
    { name: 'Firefox', type: firefox, options: {} },
    { name: 'Edge', type: chromium, options: { channel: 'msedge' } },
    { name: 'Safari', type: webkit, options: {} },
  ];
  this.browserResults = [];

  for (const entry of browserMatrix) {
    const browser = await entry.type.launch({
      ...entry.options,
      headless: process.env.HEADLESS !== 'false',
      slowMo: process.env.HEADLESS === 'false' ? 500 : 0,
    });
    try {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      const response = await page.goto(this.nriServicesAction.url, { waitUntil: 'domcontentloaded' });
      const loaded = response?.ok() && (await page.getByRole('heading', { name: 'NRI Services in India', exact: true }).isVisible());
      this.browserResults.push({ name: entry.name, loaded });
    } finally {
      await browser.close();
    }
  }
});

Then('each browser should load the NRI page successfully', async function () {
  expect(this.browserResults).toHaveLength(4);
  for (const result of this.browserResults) {
    expect(result.loaded, `${result.name} should load the NRI page`).toBe(true);
  }
});

When('I enter markup text in the name field without submitting', async function () {
  this.dialogSeen = false;
  this.page.on('dialog', async (dialog) => {
    this.dialogSeen = true;
    await dialog.dismiss();
  });
  this.markupText = '<b>plain text</b>';
  await this.nriServicesObject.nameInput.fill(this.markupText);
});

Then('the markup should remain text and no dialog should appear', async function () {
  await expect(this.nriServicesObject.nameInput).toHaveValue(this.markupText);
  expect(this.dialogSeen).toBe(false);
});

When('I follow the home breadcrumb and return to the NRI page', async function () {
  await this.page.getByRole('link', { name: 'Home', exact: true }).click();
  await this.page.waitForURL('https://www.nobroker.in/');
  await this.nriServicesAction.open();
});

Then('the NRI quick links should lead to working pages', async function () {
  const links = await this.nriServicesAction.getQuickLinks();
  const expectedCategories = [
    /^NRI Property Management In India$/i,
    /^NRI Tax Filing Services$/i,
    /^NRI Rental Agreement$/i,
    /^NRI Property for Sale in India$/i,
    /^NRI Property for Rent in India$/i,
  ];

  for (const category of expectedCategories) {
    const link = links.find(({ text }) => category.test(text));
    expect(link, `Expected a quick link matching ${category}`).toBeDefined();
    const response = await this.page.request.get(link.href);
    expect(response.status(), `${link.href} should not return an HTTP error`).toBeLessThan(400);
  }
});

When('I measure the NRI page load', async function () {
  const startedAt = Date.now();
  await this.nriServicesAction.open(this.nriServicesAction.url, { measureLayoutShift: true });
  await this.page.waitForLoadState('load');
  this.pageLoadTime = Date.now() - startedAt;
  this.pageMetrics = await this.page.evaluate(() => ({
    layoutShift: window.__nriLayoutShift || 0,
    brokenVisibleImages: [...document.images].filter(
      (image) =>
        image.getBoundingClientRect().width > 0 &&
        image.getBoundingClientRect().height > 0 &&
        image.complete &&
        image.naturalWidth === 0,
    ).length,
  }));
});

Then('the page should load within 5 seconds with no major layout shift or broken visible images', async function () {
  expect(this.pageLoadTime).toBeLessThanOrEqual(5000);
  expect(this.pageMetrics.layoutShift).toBeLessThanOrEqual(0.1);
  expect(this.pageMetrics.brokenVisibleImages).toBe(0);
});

