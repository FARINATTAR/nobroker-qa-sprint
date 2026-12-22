# NoBroker QA Sprint — Unified Playwright BDD Automation Framework

A unified **Manual Testing + Playwright + Cucumber (BDD) + Page Object Model (POM)** automation framework for **[NoBroker](https://www.nobroker.in/)**, built collaboratively by a 5-member QA team.

---

## Team Coverage (154 Scenarios | 509 Steps)

| Member | Modules Automated | Profile | Scenarios |
| :--- | :--- | :--- | :---: |
| **Farin** | Home Loan Navigation, EMI Calculator, Edge Cases, Apply Now, Banking Partners & FAQs | `farin` (`ts01`–`ts05`) | 16 |
| **Mehak** | Click & Earn, Contact Us, NRI Services, Pay Tuition Fees, Post Property | `mehak` | 36 |
| **Pratiksha** | Commercial Plans, Corporate Enquiry, Free Listing, Home Loan Eligibility, Rent Agreement | `pratiksha` | 41 |
| **Rushikesh** | Blog, Packers & Movers, Painting & Cleaning, Refer & Earn, Property Search | `rushikesh` | 25 |
| **Snehlata** | Buyer Plans, Home Services, Property Search, Rent Receipt Generator, Tenant Plans | `snehlata` | 36 |
| **Total** | **25 Feature Files** | `default` | **154** |

---

## Framework Highlights
- **Single Unified Architecture:** One `package.json`, `cucumber.js`, `runner.js`, `hooks/hooks.js`, and shared `utils/`.
- **BDD + POM:** Plain-English Gherkin features (`Given` / `When` / `Then` / `And` / `But`) backed by reusable Page Objects.
- **Data-Driven Testing:** Supports Excel (`.xlsx`), JSON (`.json`), CSV (`.csv`), `Scenario Outline`, and `DataTable`.
- **Cross-Browser & Parallel Execution:** Run on **Chromium**, **Firefox**, and **WebKit** sequentially or simultaneously via `runner.js` and `parallel` profile.
- **Media & Custom Reporting:**
  - `.webm` video recording for every scenario (`reports/videos/`)
  - Automatic `.png` screenshots on failure (`reports/screenshots/`)
  - Default Cucumber HTML, **Custom Dashboard** (`reports/custom-report.html`), and **Failed-Only Report** (`reports/failed-report.html`)

---

## Project Structure

```text
sprint/
├── features/          # All 25 Gherkin .feature files
├── stepDefinitions/   # All 26 Cucumber step definition files
├── pages/             # BasePage & all module Page Objects / Actions
├── hooks/             # Shared Before/After hooks (browser, video, fail screenshots)
├── utils/             # browserUtils, excelReader, jsonReader, reportGenerator, helpers
├── data/              # Excel (.xlsx), JSON (.json), and CSV (.csv) test data
├── docs/              # Manual Excel test deliverables & documentation per member
├── reports/           # HTML reports, failure screenshots, and execution videos
├── cucumber.js        # Profiles (default, parallel, per-member, ts01-ts05, positive, negative)
├── runner.js          # Parallel cross-browser runner (Chromium + Firefox + WebKit)
└── package.json       # One-click npm scripts
```

---

## Quick Start

```bash
npm install
npx playwright install
```

### Run Commands
```bash
# Run all 133 scenarios
npm test

# Run in parallel (3 workers)
npm run test:parallel

# Run parallel cross-browser (Chromium + Firefox + WebKit)
npm run test:cross-browser

# Run an individual team member's suite
npm run test:farin
npm run test:mehak
npm run test:pratiksha
npm run test:rushikesh
npm run test:snehlata

# Run tag-based profiles
npx cucumber-js -p positive
npx cucumber-js -p negative

# Run headless
HEADLESS=true npm run test:farin

# Generate Custom & Failed-Only HTML reports
npm run report
```

---

## Git Branch Workflow (For Collaborators)

1. Pull the latest unified `main` branch:
   ```bash
   git checkout main
   git pull origin main
   ```
2. Create your own branch:
   ```bash
   git checkout -b <your-name>
   ```
3. Make updates in your module's files, test locally, commit, and push to your branch:
   ```bash
   git push -u origin <your-name>
   ```
4. Open a **Pull Request** on GitHub to merge into `main`.

---

## Tech Stack
- **Automation:** Playwright, Cucumber.js (`@cucumber/cucumber`)
- **Language:** JavaScript (Node.js)
- **Design Pattern:** Behavior-Driven Development (BDD) + Page Object Model (POM)
- **Data & Reporting:** `xlsx`, `exceljs`, `read-excel-file`, JSON, CSV, Node `assert`, Playwright Expect, Custom HTML Reports
