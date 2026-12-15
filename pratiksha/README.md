# NoBroker QA Automation Suite

Playwright and Cucumber automation for NoBroker Corporate Enquiry, Free Listing, Rent Agreement, Home Loan, and Commercial flows.

## Project layout

```text
BDD/
  features/
  Hooks/
  StepDefinition/
config/
test-data/
tests/
  BaseLibrary/
  PageAction/
  PageObject/
  TestScripts/
utils/
cucumber.js
playwright.config.js
package.json
```

## Run tests

```powershell
npm ci
npx playwright install chromium
npm test
npm run test:cucumber
```

Use the scripts in `package.json` for module-specific, tagged, and cross-browser runs. Test data is stored in `test-data/`; generated reports and test results are excluded from version control.
