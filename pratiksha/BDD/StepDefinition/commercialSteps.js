const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { readJson, readCsv, getRowByCaseId } = require('../../utils/dataReader');

const commercialData = readJson('test-data/commercialData.json');
const commercialRows = readCsv('test-data/commercialData.csv');

Given('I open the Commercial Tenant Plans page', async function () {
  await this.commercialPage.openTenantPlans();
});

When('I check the Tenant plan cards on the page', async function () {
  await expect(this.commercialPage.planCards).toHaveCount(
    commercialData.tenantPlansStaticCase.plans.length
  );
});

Then(
  'all 3 Tenant plans, GST text, MOST POPULAR badge, and Subscribe buttons should be visible',
  async function () {
    const cfg = commercialData.tenantPlansStaticCase;
    const bodyText = await this.commercialPage.getPageBodyText();

    expect(bodyText).toContain(cfg.popularBadge);
    for (const plan of cfg.plans) {
      const card = this.commercialPage.getPlanCard(plan.name);
      await expect(card).toBeVisible();
      await expect(card).toContainText(plan.price);
      await expect(card).toContainText(cfg.gstText);
      await expect(this.commercialPage.getSubscribeButton(plan.name)).toBeVisible();
    }
  }
);

Given('I open the Commercial Plans page for {string}', async function (datasetId) {
  const row = getRowByCaseId(commercialRows, datasetId);
  await this.commercialPage.openPlansByRoute(row.route);
});

When('I click the Commercial plan card for {string}', async function (datasetId) {
  const row = getRowByCaseId(commercialRows, datasetId);
  await this.commercialPage.selectPlan(row.planName);
  this.benefitsSummary = await this.commercialPage.getBenefitsSummary();
});

Then('the Tenant benefits section should update for {string}', async function (datasetId) {
  const row = getRowByCaseId(commercialRows, datasetId);
  expect(this.benefitsSummary.fullText).toContain(row.expectedValidity);
  expect(this.benefitsSummary.fullText).toContain(row.expectedHighlight);
});

Then('the Owner plan validity and checklist should update for {string}', async function (datasetId) {
  const row = getRowByCaseId(commercialRows, datasetId);
  expect(this.benefitsSummary.fullText).toContain(row.expectedValidity);

  const enabledText = this.benefitsSummary.enabledFeatures.join(' | ');
  expect(enabledText).toContain(row.expectedHighlight);

  const disabledText = this.benefitsSummary.disabledFeatures.join(' | ');
  if (row.expectedDisabledFeature === 'NONE') {
    expect(this.benefitsSummary.disabledFeatures).toHaveLength(0);
  } else {
    expect(disabledText).toContain(row.expectedDisabledFeature);
  }
});

Given('I open the Commercial Tenant Plans page as a logged out user', async function () {
  await this.commercialPage.openPlansByRoute(commercialData.subscribeGateCase.route);
});

When('I click Subscribe on the Relax plan card', async function () {
  await this.commercialPage.clickSubscribeForPlan(commercialData.subscribeGateCase.planName);
});

Then('the page should open the Login or Sign up popup asking for phone number', async function () {
  const gateCfg = commercialData.subscribeGateCase;
  const bodyText = await this.commercialPage.getPageBodyText();

  expect(this.page.url()).toContain(gateCfg.expectedHash);
  expect(bodyText).toContain(gateCfg.modalTitle);
  expect(bodyText).toContain(gateCfg.promptText);
  await expect(this.commercialPage.loginPhoneInput).toBeVisible();
});

Given('I open the Commercial login popup from {string}', async function (datasetId) {
  const row = getRowByCaseId(commercialRows, datasetId);
  await this.commercialPage.openPlansByRoute(row.route);
  await this.commercialPage.clickSubscribeForPlan(row.planName);
});

When('I enter invalid phone number {string} and click Continue', async function (datasetId) {
  const row = getRowByCaseId(commercialRows, datasetId);
  await this.commercialPage.submitLoginPhone(row.phoneInput);
});

Then('it should stop and show the phone error message for {string}', async function (datasetId) {
  const row = getRowByCaseId(commercialRows, datasetId);
  await expect(this.commercialPage.loginPhoneError).toBeVisible();
  await expect(this.commercialPage.loginPhoneError).toContainText(row.expectedError);
});
