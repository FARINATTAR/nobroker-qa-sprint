const { test, expect } = require('@playwright/test');
const CommercialPage = require('../PageObject/CommercialPage');
const { readJson, readCsv } = require('../../utils/dataReader');

const commercialData = readJson('test-data/commercialData.json');
const commercialRows = readCsv('test-data/commercialData.csv');

test.describe('TS_Commercial_05 - NoBroker Commercial Plans', () => {
  let commercialPage;

  test.beforeEach(async ({ page }) => {
    commercialPage = new CommercialPage(page);
  });

  test('@TC_CP_01 @Positive @Static displays Commercial Tenant plan cards, prices, GST, and Subscribe buttons', async () => {
    const cfg = commercialData.tenantPlansStaticCase;
    await commercialPage.openTenantPlans();

    await expect(commercialPage.planCards).toHaveCount(cfg.plans.length);
    const bodyText = await commercialPage.getPageBodyText();
    expect(bodyText).toContain(cfg.popularBadge);

    for (const plan of cfg.plans) {
      const card = commercialPage.getPlanCard(plan.name);
      await expect(card).toBeVisible();
      await expect(card).toContainText(plan.price);
      await expect(card).toContainText(cfg.gstText);
      await expect(commercialPage.getSubscribeButton(plan.name)).toBeVisible();
    }
  });

  for (const row of commercialRows.filter((r) => r.testCaseId === 'TC_CP_02')) {
    test(`@TC_CP_02 @Positive @Dynamic @DataDriven @Parameterized [${row.caseId}] updates Tenant benefits for ${row.planName}`, async () => {
      await commercialPage.openPlansByRoute(row.route);
      await commercialPage.selectPlan(row.planName);

      const summary = await commercialPage.getBenefitsSummary();
      expect(summary.fullText).toContain(row.expectedValidity);
      expect(summary.fullText).toContain(row.expectedHighlight);
    });
  }

  for (const row of commercialRows.filter((r) => r.testCaseId === 'TC_CP_03')) {
    test(`@TC_CP_03 @Positive @Dynamic @DataDriven @Parameterized [${row.caseId}] updates Owner validity and checklist for ${row.planName}`, async () => {
      await commercialPage.openPlansByRoute(row.route);
      await commercialPage.selectPlan(row.planName);

      const summary = await commercialPage.getBenefitsSummary();
      expect(summary.fullText).toContain(row.expectedValidity);
      expect(summary.enabledFeatures.join(' | ')).toContain(row.expectedHighlight);

      if (row.expectedDisabledFeature === 'NONE') {
        expect(summary.disabledFeatures).toHaveLength(0);
      } else {
        expect(summary.disabledFeatures.join(' | ')).toContain(row.expectedDisabledFeature);
      }
    });
  }

  test('@TC_CP_04 @Negative @Dynamic prompts Login or Sign up modal when clicking Subscribe logged out', async ({
    page,
  }) => {
    const gateCfg = commercialData.subscribeGateCase;
    await commercialPage.openPlansByRoute(gateCfg.route);
    await commercialPage.clickSubscribeForPlan(gateCfg.planName);

    const bodyText = await commercialPage.getPageBodyText();
    expect(page.url()).toContain(gateCfg.expectedHash);
    expect(bodyText).toContain(gateCfg.modalTitle);
    expect(bodyText).toContain(gateCfg.promptText);
    await expect(commercialPage.loginPhoneInput).toBeVisible();
  });

  for (const row of commercialRows.filter((r) => r.testCaseId === 'TC_CP_05')) {
    test(`@TC_CP_05 @Negative @Dynamic @Parameterized @DataDriven [${row.caseId}] validates phone input "${row.phoneInput}" in login modal`, async () => {
      await commercialPage.openPlansByRoute(row.route);
      await commercialPage.clickSubscribeForPlan(row.planName);
      await commercialPage.submitLoginPhone(row.phoneInput);

      await expect(commercialPage.loginPhoneError).toBeVisible();
      await expect(commercialPage.loginPhoneError).toContainText(row.expectedError);
    });
  }
});
