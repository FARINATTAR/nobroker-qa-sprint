const { test, expect } = require('@playwright/test');
const { ReferAndEarnAction } = require('../PageAction/ReferAndEarnAction.spec');

const HOME_URL = 'https://www.nobroker.in/';
const REFER_AND_EARN_URL = 'https://www.nobroker.in/refer-and-earn';

test.describe('NoBroker Refer & Earn Automation (Humanized POM)', () => {
  // TC_01 - STATIC TEST CASE
  test('TC_01 [Static] - Verify Refer and Earn page opens without logging in', async ({ page }) => {
    const referAction = new ReferAndEarnAction(page, expect);

    await referAction.openNoBrokerHomePage(HOME_URL);
    await referAction.navigateToReferAndEarnFromHome();
    await referAction.verifyReferAndEarnAccessibleWithoutLogin();
  });

  // TC_02 - POSITIVE TEST CASE
  test('TC_02 [Positive] - Verify clicking Refer Now opens the login popup', async ({ page }) => {
    const referAction = new ReferAndEarnAction(page, expect);

    await referAction.openReferAndEarnDirectly(REFER_AND_EARN_URL);
    await referAction.clickReferNowAndVerifyLoginPopup();
  });

  // TC_03 - POSITIVE TEST CASE
  test('TC_03 [Positive] - Verify FAQ questions expand and collapse', async ({ page }) => {
    const referAction = new ReferAndEarnAction(page, expect);

    await referAction.openReferAndEarnDirectly(REFER_AND_EARN_URL);
    await referAction.verifyFaqExpandAndCollapse(0);
    await referAction.verifyFaqExpandAndCollapse(1);
  });

  // TC_04 - PARAMETERIZED + NEGATIVE TEST CASE
  const invalidMobileNumbers = ['12345', '0000000000', 'abcde', '98765'];

  for (const invalidMobile of invalidMobileNumbers) {
    test(`TC_04 [Parameterized + Negative] - Verify invalid mobile number "${invalidMobile}" is rejected`, async ({ page }) => {
      const referAction = new ReferAndEarnAction(page, expect);

      await referAction.openReferAndEarnDirectly(REFER_AND_EARN_URL);
      await referAction.clickReferNowAndVerifyLoginPopup();
      await referAction.enterInvalidMobileAndVerifyRejection(invalidMobile);
    });
  }

  // TC_05 - BDD TEST CASE
  test('TC_05 [BDD] - Verify guest user can access Refer and Earn using BDD', async ({ page }) => {
    const referAction = new ReferAndEarnAction(page, expect);

    await test.step('Given a guest user opens the NoBroker home page without logging in', async () => {
      await referAction.openNoBrokerHomePage(HOME_URL);
    });

    await test.step('When the user navigates to the Refer and Earn page', async () => {
      await referAction.navigateToReferAndEarnFromHome();
    });

    await test.step('Then the Refer and Earn page loads and guest actions and FAQs are accessible', async () => {
      await referAction.verifyReferAndEarnAccessibleWithoutLogin();
      await referAction.verifyFaqExpandAndCollapse(0);
    });
  });
});
