# NoBroker QA Sprint — Run Commands (Farin - Home Loan)

## 1. Run Farin's Home Loan Scenarios
- **Run all Farin scenarios (ts01 to ts05):**
  ```bash
  npm run test:farin
  ```
- **Run individual modules:**
  ```bash
  npm run test:ts01
  npm run test:ts02
  npm run test:ts03
  npm run test:ts04
  npm run test:ts05
  ```

---

## 2. Parallel Execution (Faster Run)
- **Run Farin's scenarios in parallel (3 workers):**
  ```bash
  node utils/runCucumber.js -p farin --parallel 3
  ```
- **Run entire team's suite in parallel (3 workers):**
  ```bash
  npm run test:parallel
  ```

---

## 3. Cross-Browser Execution (Chromium, Firefox, WebKit)
- **Run ONLY Farin's scenarios on ALL 3 browsers (Chromium + Firefox + WebKit):**
  ```bash
  node runner.js -p farin
  ```
- **Run ONLY Farin's scenarios on a single browser:**
  ```bash
  node runner.js --single chromium -p farin
  node runner.js --single firefox -p farin
  node runner.js --single webkit -p farin
  ```
- **Run entire team's suite cross-browser:**
  ```bash
  npm run test:cross-browser
  ```

---

## 4. Positive / Negative / Specific Scenario (Tags & Line Numbers)
- **Run ONLY Excel Data-Driven scenario (ts02):**
  ```bash
  node utils/runCucumber.js features/home_loan/ts02_emi_calculator.feature --tags "@Excel"
  ```
- **Run ONLY `@PS_02` Negative scenario (Plans & Services — Property Search without locality):**
  ```bash
  node utils/runCucumber.js --tags "@PS_02"
  ```
- **Run ONLY Positive scenarios (in Farin's module):**
  ```bash
  node utils/runCucumber.js -p farin --tags "@positive or @Positive"
  ```
- **Run ONLY Negative scenarios (in Farin's module):**
  ```bash
  node utils/runCucumber.js -p farin --tags "@negative or @Negative"
  ```
- **Run all Positive / Negative across entire project:**
  ```bash
  npm run test:positive
  npm run test:negative
  ```
- **Run a single scenario by line number:**
  ```bash
  node utils/runCucumber.js features/home_loan/ts02_emi_calculator.feature:29
  ```
- **Skip specific scenarios (e.g., 40 out of 50, or 2nd & 4th):**
  ```bash
  node utils/runCucumber.js --tags "not @skip"
  ```

---

## 5. Demo Mode (Slow Motion / Headless in Git Bash)
- **Slow down browser actions (1200ms) so Ma'am can see clearly:**
  ```bash
  SLOWMO=1200 node utils/runCucumber.js -p ts01
  ```
- **Run in Headless mode (no browser window):**
  ```bash
  HEADLESS=true npm run test:farin
  ```

---

## 6. Reports
- **Generate/refresh custom & Extent HTML reports manually:**
  ```bash
  npm run report
  ```
- **Report locations (`reports/` folder):**
  - `reports/extent-report/latest-extent-report.html`
  - `reports/custom-report.html`
  - `reports/failed-report.html`
  - `reports/cucumber-report.html` & `reports/cucumber-report.json`
  - `reports/videos/` & `reports/screenshots/`
