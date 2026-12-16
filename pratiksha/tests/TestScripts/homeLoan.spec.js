const { test, expect } = require('@playwright/test');
const HomeLoanPage = require('../PageObject/HomeLoanPage');
const { readJson, readCsv } = require('../../utils/dataReader');

const hlData = readJson('test-data/homeLoanData.json');
const hlRows = readCsv('test-data/homeLoanData.csv');

test.describe('TS_HomeLoan_02 - NoBroker Home Loan Eligibility Calculator', () => {
  let homeLoanPage;

  test.beforeEach(async ({ page }) => {
    homeLoanPage = new HomeLoanPage(page);
  });

  test('@TC_HL_01 @Positive @Static loads eligibility calculator inputs and criteria', async ({
    page,
  }) => {
    const staticCfg = hlData.staticPageCase;
    await homeLoanPage.openEligibilityCalculator(staticCfg.defaultCity);

    await expect(page).toHaveURL(new RegExp(staticCfg.route, 'i'));
    await expect(homeLoanPage.pageHeading).toContainText(staticCfg.expectedHeading);
    await expect(homeLoanPage.eligibilitySection).toContainText(staticCfg.expectedCalculatorTitle);
    await expect(homeLoanPage.monthlyIncomeInput).toBeVisible();
    await expect(homeLoanPage.otherEmisInput).toBeVisible();
    await expect(homeLoanPage.interestRateInput).toBeVisible();
    await expect(homeLoanPage.tenureInput).toBeVisible();
    await expect(homeLoanPage.criteriaHeading).toBeVisible();
    expect(await homeLoanPage.getMaxEligibleLoanText()).toBe(staticCfg.expectedDefaultMaxLoan);
  });

  test('@TC_HL_02 @Negative @Dynamic shows inline validation on blank Check Eligibility form', async ({
    page,
  }) => {
    test.fail(
      true,
      'Known UX/validation bug: clicking Check Eligibility with blank fields opens #signup-login instead of inline errors.'
    );
    const formCfg = hlData.blankCheckFormCase;
    await homeLoanPage.openEligibilityCalculator(hlData.staticPageCase.defaultCity);

    await expect(homeLoanPage.sideFormNameInput).toHaveValue('');
    await expect(homeLoanPage.sideFormMobileInput).toHaveValue('');
    await homeLoanPage.clickCheckEligibility();

    expect(page.url()).not.toContain(formCfg.signupHash);
    const sideFormText = await homeLoanPage.getSideFormText();
    for (const errText of formCfg.expectedInlineErrors) {
      expect(sideFormText).toContain(errText);
    }
  });

  for (const row of hlRows.filter((r) => r.testCaseId === 'TC_HL_03')) {
    test(`@TC_HL_03 @Positive @DataDriven [${row.caseId}] recalculates eligible loan dynamically`, async () => {
      await homeLoanPage.openEligibilityCalculator(hlData.staticPageCase.defaultCity);
      await homeLoanPage.setCalculatorValues({
        income: row.initialIncome,
        tenure: row.initialTenure,
        rate: row.initialRate,
      });
      const initialLoan = await homeLoanPage.getMaxEligibleLoanAmount();

      await homeLoanPage.setCalculatorValues({
        income: row.updatedIncome,
        tenure: row.updatedTenure,
        rate: row.updatedRate,
      });
      const updatedLoan = await homeLoanPage.getMaxEligibleLoanAmount();

      expect(updatedLoan).toBeGreaterThan(initialLoan);
      if (row.expectedUpdatedAmount) {
        expect(updatedLoan).toBe(Number(row.expectedUpdatedAmount));
      }
    });
  }

  for (const row of hlRows.filter((r) => r.testCaseId === 'TC_HL_04')) {
    test(`@TC_HL_04 @Negative @DataDriven [${row.caseId}] validates monthly income ${row.initialIncome}`, async () => {
      if (row.expectedOutcome === 'blocked_or_error') {
        test.fail(
          true,
          'Known validation bug: calculator accepts negative monthly income without warning.'
        );
      }

      await homeLoanPage.openEligibilityCalculator(hlData.staticPageCase.defaultCity);
      await homeLoanPage.setCalculatorValues({ income: row.initialIncome });

      if (row.expectedOutcome === 'zero_output') {
        expect(await homeLoanPage.getMaxEligibleLoanAmount()).toBe(0);
      } else {
        const inputVal = await homeLoanPage.getValue(homeLoanPage.monthlyIncomeInput);
        const sectionText = await homeLoanPage.eligibilitySection.innerText();
        const hasError = /invalid|negative|error|greater/i.test(sectionText);
        expect(inputVal.startsWith('-') && !hasError).toBe(false);
      }
    });
  }

  for (const row of hlRows.filter((r) => r.testCaseId === 'TC_HL_05')) {
    test(`@TC_HL_05 @Negative @Parameterized [${row.caseId}] validates interest rate ${row.initialRate}`, async () => {
      if (row.expectedOutcome === 'blocked_or_error') {
        test.fail(
          true,
          'Known boundary bug: interest rate > 20% is accepted in input box without validation limit.'
        );
      }

      await homeLoanPage.openEligibilityCalculator(hlData.staticPageCase.defaultCity);

      if (row.expectedOutcome === 'text_blocked') {
        await homeLoanPage.typeInterestRate(row.initialRate);
        await expect(homeLoanPage.interestRateInput).toHaveValue('');
      } else if (row.expectedOutcome === 'zero_output') {
        await homeLoanPage.setCalculatorValues({ rate: row.initialRate });
        expect(await homeLoanPage.getMaxEligibleLoanAmount()).toBe(0);
      } else {
        await homeLoanPage.setCalculatorValues({ rate: row.initialRate });
        const rateVal = Number(await homeLoanPage.getValue(homeLoanPage.interestRateInput));
        const sectionText = await homeLoanPage.eligibilitySection.innerText();
        const hasLimitError = /exceed|cannot exceed|must be|valid interest|rate limit/i.test(
          sectionText
        );
        expect(rateVal > 20 && !hasLimitError).toBe(false);
      }
    });
  }
});
