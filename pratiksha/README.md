# NoBroker Test Automation (Playwright POM + Cucumber BDD)

Playwright Test and Cucumber BDD suites covering three NoBroker modules using a shared Page Object Model and external JSON/CSV test data:

- **Corporate Partnership (`TS_Corporate_03`)**: `TC_CE_01` – `TC_CE_10`
- **Rent Agreement (`TS_RentAgreement_01`)**: `TC_RA_05`, `TC_RA_02`, `TC_RA_09`
- **Free Property Listing (`TS_FreeListing_04`)**: `TC_FL_01`, `TC_FL_03`, `TC_FL_04`, `TC_FL_06`, `TC_FL_09`

## Project Layout

```text
├── config/
│   └── config.js
├── features/
│   ├── corporateEnquiry.feature
│   ├── freeListing.feature
│   ├── rentAgreement.feature
│   ├── step_definitions/
│   │   ├── corporateSteps.js
│   │   ├── freeListingSteps.js
│   │   └── rentAgreementSteps.js
│   └── support/
│       ├── hooks.js
│       └── world.js
├── test-data/
│   ├── corporateEnquiryData.js
│   ├── corporateEnquiryData.json
│   ├── enquiryFormData.csv
│   ├── freeListingData.csv
│   ├── freeListingData.json
│   └── rentAgreementData.json
├── tests/
│   ├── BaseLibrary/BaseLibrary.js
│   ├── PageAction/PageAction.js
│   ├── PageObject/
│   │   ├── CorporateOffersPage.js
│   │   ├── CorporateSolutionsPage.js
│   │   ├── FreeListingPage.js
│   │   └── RentAgreementPage.js
│   └── TestScripts/
│       ├── corporateEnquiry.spec.js
│       ├── freeListing.spec.js
│       └── rentAgreement.spec.js
├── utils/
│   └── dataReader.js
├── cucumber.js
├── playwright.config.js
└── package.json
```

## Run Commands

In Command Prompt (`cmd`):

```bat
npm ci
npx playwright install chromium
npm test
npm run test:cucumber
npm run test:all
```

In Windows PowerShell, use `.cmd` (`npm.cmd` / `npx.cmd`):

```powershell
npm.cmd test
npm.cmd run test:cucumber
npm.cmd run test:all
```

Cucumber writes HTML/JSON reports to `reports/cucumber-report.html` and `reports/cucumber-report.json`, and attaches screenshots/videos on failures. Known live-site validation bugs (`TC_CE_04`, `TC_CE_07`, `TC_FL_06`) are marked `test.fail(...)` in Playwright and commented out in the `.feature` files.
