# NoBroker QA Sprint Project (Manual + Playwright BDD Automation)

End-to-end **Manual Testing** and **Playwright + Cucumber (BDD) / POM Automation** sprint project for **[NoBroker](https://www.nobroker.in/)** by a 5-member QA team.

---

## Team Members & Module Ownership

| Member | Folder | Assigned Modules | Deliverables |
| :--- | :--- | :--- | :--- |
| **Farin** | `farin/` | **Home Loan & EMI Calculator** | Manual Suite (`NoBroker_HomeLoan_Test_Deliverables_Final.xlsx` — 5 Scenarios, 50 TCs, 3 Defects), `01_user_stories_and_functions.md`, `02_test_scenarios.md`, `NoBrokerBDDAutomation/` (5 `.feature` files, 16 runs passing), `NoBrokerPOMAutomation/` |
| **Rushikesh** | `rushikesh/` | **Property Search, Painting & Cleaning, Refer & Earn, Packers & Movers, Blog** | Manual Suite (`NOBroker_test_suite.xlsx`), `Nobroker/` (Cucumber BDD + Playwright POM + CSV/JSON/XLSX test data) |
| **Snehlata** | `snehlata/` | **Rent Receipt Generator, Home Services, Tenant Plans** | Manual Suite (`NoBroker_QA_Test_Cases_1 (2).xlsx`), `BDD/` (3 Cucumber BDD suites with Excel & JSON data-driven tests) |
| **Mehak** | `mehak/` | **Post Property, Contact Us, Click & Earn, Pay Tuition Fees, NoBroker for NRIs** | Manual Suite (`NoBroker_Test_Cases - 5_Scenarios.xlsx`) |
| **Pratiksha** | `pratiksha/` | **Consolidated NoBroker Test Suite** | Workbook (`NoBroker_Complete_Test_Suite.xlsx`) |

---

## Sprint Day-Wise Plan & Progress

### Day 1 — Requirement Analysis & Manual Test Design
- Explored live NoBroker website flows across assigned modules with zero module overlap.
- Created User Stories, Positive & Negative Test Scenarios, and Manual Test Cases in Markdown and Excel workbooks.
- Finalized manual test suites for all 5 team members.

### Day 2 — Manual Execution, Defect Logging & Automation Setup
- Executed manual test cases against `https://www.nobroker.in/` and logged defects (including `DEF_HL_01`–`DEF_HL_03` in Farin's Home Loan workbook).
- Initialized Playwright **Page Object Model (POM)** and **Cucumber BDD** automation frameworks (`farin/NoBrokerBDDAutomation`, `farin/NoBrokerPOMAutomation`, `snehlata/BDD`).
- Implemented browser hooks, reusable `BasePage` helpers, and initial feature/step files.

### Day 3 — Full BDD Coverage, Data-Driven Testing & Final Integration
- Expanded BDD suites across **Static**, **Parametrized (`Scenario Outline`)**, **DataTable**, **Excel (`.xlsx`)**, and **JSON (`.json`)** test types.
- Added Rushikesh's `Nobroker/` BDD + POM suites (Search, Blog, Painting & Cleaning, Refer & Earn, Packers & Movers), Snehlata's `Home Services` & `Tenant Plans` BDD suites, and Pratiksha's consolidated workbook.
- Refined negative tests with Gherkin `But` steps and live red validation caution assertions (Apply Now form & invalid URL handling).
- Verified Farin's full 5-feature Home Loan BDD suite: **16 scenarios (16 passed), 64 steps (64 passed)** covering **24 manual test cases**.

---

## Repository Structure

```text
sprint/
├── README.md
├── farin/
│   ├── 01_user_stories_and_functions.md
│   ├── 02_test_scenarios.md
│   ├── NoBroker_HomeLoan_Test_Deliverables_Final.xlsx
│   ├── NoBrokerBDDAutomation/
│   │   ├── cucumber.js
│   │   ├── data/                  # testData.xlsx & emiData.json
│   │   ├── features/              # ts01, homeLoan (@ts02), ts03, ts04, ts05
│   │   ├── hooks/                 # Before/After Playwright browser hooks
│   │   ├── pages/                 # BasePage, HomePage, HomeLoanPage, ApplyNowPage
│   │   ├── stepDefinitions/       # Cucumber step definitions with Node assertions
│   │   ├── utils/                 # browserUtils, excelReader, jsonReader
│   │   └── reports/               # cucumber-report.html
│   └── NoBrokerPOMAutomation/
├── rushikesh/
│   ├── NOBroker_test_suite.xlsx
│   └── Nobroker/                  # Cucumber BDD + Playwright POM suites
├── snehlata/
│   ├── NoBroker_QA_Test_Cases_1 (2).xlsx
│   └── BDD/                       # Rent Receipt, Home Services, Tenant Plans BDD
├── mehak/
│   └── NoBroker_Test_Cases - 5_Scenarios.xlsx
└── pratiksha/
    └── NoBroker_Complete_Test_Suite.xlsx
```

---

## How to Run (Home Loan BDD Suite)

```bash
cd farin/NoBrokerBDDAutomation
npm install
```

- **Run all 5 Home Loan feature files (16 scenarios):**
  ```bash
  BROWSER=chromium npx cucumber-js
  ```
- **Run a specific feature/tag:**
  ```bash
  BROWSER=chromium npx cucumber-js --tags "@ts02"
  BROWSER=chromium npx cucumber-js --tags "@ts04"
  ```
- **View HTML Report:**
  Open `farin/NoBrokerBDDAutomation/reports/cucumber-report.html` in any browser.

---

## Tech Stack
- **Automation:** Playwright, Cucumber.js (`@cucumber/cucumber`)
- **Language:** JavaScript (Node.js)
- **Design Pattern:** Page Object Model (POM) + BDD (Gherkin)
- **Data-Driven:** `xlsx` (Excel) & JSON
- **Assertions & Reporting:** Node `assert` + Cucumber HTML Report
