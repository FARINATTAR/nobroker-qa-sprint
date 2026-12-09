# Sprint Day 2 — Test Summary Report (Manual Testing Closure)

## 1. Project Overview
- **Project Name:** NoBroker Web Application — Manual & Playwright BDD Testing Sprint
- **Application URL:** `https://www.nobroker.in/`
- **Sprint Phase:** Day 1 & Day 2 (Manual Testing Phase)
- **Team Size:** 5 Members
- **Report Date:** 2026-12-08

## 2. Scope Tested
- **In Scope:**
  - Home Page (`Buy` / `Rent` / `Commercial` tabs, City dropdown, Locality autocomplete, Empty search validation)
  - Search & Listings Page (`BHK Type` filter, `Sort By` dropdown, `Reset`, Property card details)
  - Property Details Page (New-tab navigation, Breadcrumbs, Overview, Amenities, Contact/Schedule Visit)
  - Get Owner Details / Login Modal (Modal launch, Invalid mobile number validation)
  - Post Your Property Page & Pay Rent/Bills Page navigation
- **Out of Scope:**
  - Live OTP submission, actual payment gateway transactions, and real property ad submission.

## 3. Execution Metrics

| Metric | Count / Value |
| :--- | :--- |
| **Total User Stories** | 6 |
| **Total Test Scenarios** | 10 (6 Positive, 4 Negative) |
| **Total Test Cases Designed** | 15 (11 Positive, 4 Negative) |
| **Total Test Cases Executed** | 15 |
| **Passed** | 13 |
| **Failed** | 2 |
| **Pass Percentage** | 86.7% |
| **Total Defects Logged** | 2 (`DEF_01` Medium, `DEF_02` Low) |

## 4. Key Observations & Recommendations
1. **Rented-Out Listings in Search (`DEF_01`):** Filtering out inactive/rented-out properties from active search results (or showing a clear badge on the card) will improve user experience.
2. **Payment Link Labeling (`DEF_02`):** Updating the header label from `Pay Tuition Fee` to `Pay Rent & Bills` will align navigation with the landing page.
3. **Automation Readiness (Day 3 & Day 4):** 6 high-priority end-to-end test cases (`TC_01`, `TC_03`, `TC_04`, `TC_06`, `TC_09`, `TC_12`) spanning 3+ pages are finalized for Playwright BDD (POM + Cucumber/Feature files) automation.

## 5. Sign-Off
- **Manual Testing Phase Status:** **Completed** (All Day 1 & Day 2 deliverables verified and ready for Sprint Day 3 Automation).
