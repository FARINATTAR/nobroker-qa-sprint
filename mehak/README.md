# SprintAutomation

This project runs NoBroker scenarios with Cucumber and Playwright.

## Test support structure

`tests/support/world.js` defines the per-scenario Cucumber World and shared state. `tests/support/hooks.js` contains browser setup/cleanup, failure screenshots, timeout configuration, and guarded-scenario checks. Both files are loaded by `cucumber.config.js`.

## Cucumber + Page Object Model

Feature files in `tests/features/` describe scenarios in Given/When/Then format. Cucumber matches those steps to step definitions in `tests/stepDefinitions/`. Step definitions use the page classes in `tests/pages/` for page locators, UI actions, and page-specific checks; those classes extend `BasePage.js`, which shares the Playwright page and common navigation handling. This keeps the Gherkin flow separate from browser implementation details. Playwright drives the browser and performs the assertions.

## Run the BDD suite

```powershell
npm test
```

By default, the three scenarios that submit valid enquiry forms are skipped to avoid creating live callback requests. To run them against an authorized test environment:

```powershell
$env:ALLOW_LIVE_LEAD_SUBMISSIONS = 'true'
npm test
Remove-Item Env:ALLOW_LIVE_LEAD_SUBMISSIONS
```

## Pay Tuition Fees scenarios

The tuition-fee feature contains exactly five runnable cases: static, Excel-and-JSON data-driven, parameterized, dynamic, and negative phone validation. The data-driven scenario reads a phone number from each of `tests/testData/tuitionTestData.xlsx` and `tests/testData/tuitionTestData.json`, enters both into the public sign-in form, and verifies that the OTP button enables. These cases do not request an OTP or make a payment.

```powershell
npm test -- --tags '@tuition'
```

Run just the negative case with `npm test -- --tags '@tuition and @negative'`. The live NoBroker Pay page currently prompts for phone-based OTP sign-in; the selected scenarios stop before requesting an OTP or accessing payment.

## Click and Earn scenarios

The Click and Earn feature contains five runnable cases. TS3_01 and TS3_02 read `city` and `imageName` inputs from `tests/testData/clickEarnTestData.xlsx`; TS3_03 reads the same input fields from `tests/testData/clickEarnTestData.json`. The step definitions pass these values to `ClickEarnPage`, which selects the city and attaches a generated test image using the supplied file name. The test verifies the selected city and attached file. TS3_04 checks the live upload dialog, and TS3_05 is a negative validation case. Login-dependent submissions and account-history cases are not included, so this feature run has no skipped scenarios.

Run the five Click and Earn cases with:

```powershell
npm test -- --tags '@click-earn'
```

The public page is `https://www.nobroker.in/refer-and-earn`. The live photo-upload dialog currently asks for a city and image, but not an owner contact number, and the browser UI does not expose a camera-capture button. The five selected cases do not create referral submissions.

The sample enquiry data uses a reserved example.com email and a reserved North American test phone number. Override it with `NRI_TEST_NAME`, `NRI_TEST_PHONE`, and `NRI_TEST_EMAIL` if required. Set `NRI_BASE_URL` to use a staging page; the default is `https://www.nobroker.in/nri/`.

The source spreadsheet's former `/prophub/nri/services-india/` URL currently returns 404, so the suite uses the active `/nri/` route. The current page also uses a Home breadcrumb rather than a linked logo. The spreadsheet's "Inspection Plan" is currently a non-link "Property Inspections" card, so the test checks that card rather than expecting a destination page. Footer quick-link checks are scoped to the actual quick-links section, which contains active routes.

The markup-input case only enters harmless formatting text in the browser and does not submit a script payload to the live site.

The browser-matrix case requires Google Chrome, Firefox, Microsoft Edge, and Playwright WebKit (Safari engine). Install the Playwright engines if needed:

```powershell
npx playwright install chromium firefox webkit
```

## NRI enquiry scenario types

`tests/features/nri-services.feature` contains exactly five runnable scenarios: static form input, data-driven input (name and phone from `nriTestData.xlsx`, email and service from `nriTestData.json`), parameterized input from Gherkin step arguments, dynamically generated input, and a negative empty-required-fields validation. The four positive cases fill and verify the form without submitting a lead.

Run only these NRI scenarios with:

```powershell
npm test -- --tags '@nri'
```
