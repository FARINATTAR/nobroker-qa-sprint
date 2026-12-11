# NoBroker Corporate Partnership Tests

This project includes Playwright Test coverage and Cucumber BDD scenarios for
`TS_Corporate_03`, covering `TC_CE_01` through `TC_CE_10` (including both
employee-count examples in `TC_CE_07`). Both runners use the same page objects
and test data.

## Project layout

```text
team3_Nobroker/
├── config/
│   └── config.js
├── features/
│   ├── corporateEnquiry.feature
│   ├── step_definitions/
│   │   └── corporateSteps.js
│   └── support/
│       ├── hooks.js
│       └── world.js
├── test-data/
│   └── corporateEnquiryData.js
├── tests/
│   ├── BaseLibrary/
│   ├── PageAction/
│   ├── PageObject/
│   └── TestScripts/
├── cucumber.js
├── playwright.config.js
└── package.json
```

The page objects inherit browser and locator utilities through `PageAction`
from `BaseLibrary`. Cucumber hooks record a video for each scenario, save and
attach screenshots for failures, and attach failure videos to the HTML report.

## Run from PowerShell on Windows

Use the `.cmd` launchers to avoid PowerShell selecting `npx.ps1`, which may
fail when launching `node.exe` directly:

```powershell
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd test
npm.cmd run test:cucumber
```

Run both runners sequentially with:

```powershell
npm.cmd run test:all
```

Filter Cucumber scenarios:

```powershell
npm.cmd run test:cucumber:positive
npm.cmd run test:cucumber:negative
```

The Rent Agreement Contract Detail and start-date tests require an authenticated
session. Create one by running `npm.cmd run auth:save`, completing the NoBroker
OTP login in the opened browser, and pressing Enter in the terminal. The
Playwright storage state is saved under the ignored `playwright/.auth/` folder.
Then rerun the Rent Agreement tests. Do not share or commit this session file.

Cucumber creates `reports/cucumber-report.html` and
`reports/cucumber-report.json`; videos are saved under `reports/videos/`, and
failure screenshots under `reports/screenshots/`. Failure screenshots and
videos are also attached to the HTML report.

The suite targets the live NoBroker pages by default. Set `BASE_URL` to use
another compatible environment. Form submissions are intercepted so test data
is not sent to the production enquiry endpoint.

TC_CE_04 and TC_CE_07 cover mobile-number and employee-count validation. They
are commented out because the live site currently accepts those invalid values;
uncomment them after the site-side validation is fixed. Page navigation retries
once for transient network failures; other navigation errors remain visible.
