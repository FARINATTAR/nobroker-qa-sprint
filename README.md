# NoBroker QA Sprint Project

Team repository for **Manual Testing** and **Playwright + Cucumber (BDD) / POM Automation** on the **[NoBroker](https://www.nobroker.in/)** web application.

---

## Team Members & Modules

| Member | Folder | Assigned Modules |
| :--- | :--- | :--- |
| **Farin** | `farin/` | Home Loan & EMI Calculator |
| **Rushikesh** | `rushikesh/` | Property Search, Painting & Cleaning, Refer & Earn, Packers & Movers, Blog |
| **Snehlata** | `snehlata/` | Rent Receipt Generator, Home Services, Tenant Plans |
| **Mehak** | `mehak/` | Post Property, Contact Us, Click & Earn, Pay Tuition Fees, NoBroker for NRIs |
| **Pratiksha** | `pratiksha/` | Consolidated NoBroker Test Suite |

---

## Sprint Day-Wise Plan

### Day 1 — Requirement Analysis & Manual Test Design
- Explored live NoBroker website flows across all assigned modules without module overlap.
- Prepared User Stories, Positive & Negative Test Scenarios, and Manual Test Cases in Markdown and Excel workbooks.

### Day 2 — Test Execution, Defect Logging & Framework Setup
- Executed manual test cases against `https://www.nobroker.in/` and logged observed defects.
- Initialized Playwright **Page Object Model (POM)** and **Cucumber (BDD)** automation frameworks.
- Set up browser hooks, page objects, and initial feature/step definition files.

### Day 3 — BDD Expansion, Data-Driven Testing & Integration
- Expanded automation coverage with **Static**, **Parametrized (`Scenario Outline`)**, **DataTable**, **Excel (`.xlsx`)**, **JSON (`.json`)**, and **CSV** data-driven tests.
- Added negative validation and caution-message checks across modules.
- Integrated all 5 team members' manual workbooks and automation suites into `main`.

---

## Repository Structure

```text
sprint/
├── README.md
├── farin/
├── mehak/
├── pratiksha/
├── rushikesh/
└── snehlata/
```

---

## Tech Stack
- **Automation:** Playwright, Cucumber.js (`@cucumber/cucumber`)
- **Language:** JavaScript (Node.js)
- **Patterns:** Page Object Model (POM) & Behavior-Driven Development (BDD / Gherkin)
- **Test Data & Reporting:** Excel (`.xlsx`), JSON, CSV, Node `assert`, Cucumber HTML Report
