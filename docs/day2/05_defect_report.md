# Sprint Day 2 — Defect Report

**Application:** NoBroker (`https://www.nobroker.in/`)  
**Reported Date:** 2026-12-08  
**Total Defects Logged:** 2 (`DEF_01`, `DEF_02`)

---

## Defect Summary Table

| Defect ID | Related TC | Summary | Severity | Priority | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DEF_01** | TC_10 | Inactive / rented-out property listing appears in active rental search results with non-interactive `Contact` button | Medium | High | Open |
| **DEF_02** | TC_15 | Header navigation label `Pay Tuition Fee` is inconsistent with Rent Payment destination and `/pay-property-rent-online` redirects | Low | Medium | Open |

---

## Detailed Defect Logs

### DEF_01: Inactive / Rented-Out Property Appears in Active Search Results
- **Defect ID:** `DEF_01`
- **Test Case ID:** `TC_10`
- **Module / Page:** Search & Listings Page → Property Details Page
- **Severity:** Medium
- **Priority:** High
- **Environment:** Chrome Desktop, `https://www.nobroker.in/`
- **Steps to Reproduce:**
  1. Open `https://www.nobroker.in/`.
  2. Select City `Bangalore`, enter locality `Koramangala`, and click `Search`.
  3. Click on the listing `2 BHK Apartment In Kavin Rbs Residency For Rent In Koramangala`.
  4. Observe the newly opened Property Details tab.
- **Expected Result:** Active search results should filter out already rented-out / inactive properties, or clearly display an `Inactive / Rented Out` badge on the search card itself.
- **Actual Result:** The listing appears as a normal active card in search results, but the details page title appends `-Inactive`, shows a `Property rented out` banner, and leaves the `Contact` button non-interactive.

---

### DEF_02: Inconsistent Header Label (`Pay Tuition Fee`) for Rent Payment Flow
- **Defect ID:** `DEF_02`
- **Test Case ID:** `TC_15`
- **Module / Page:** Home Page Header → Pay Rent / Bills Page
- **Severity:** Low
- **Priority:** Medium
- **Environment:** Chrome Desktop, `https://www.nobroker.in/`
- **Steps to Reproduce:**
  1. Open `https://www.nobroker.in/`.
  2. Inspect the top header navigation buttons (`Pay Tuition Fee`, `For Property owners`, `Sign up`, `Log in`).
  3. Navigate to `https://www.nobroker.in/pay-property-rent-online`.
- **Expected Result:** Header button should clearly reflect Rent/Bill Payments (e.g., `Pay Rent` or `Pay Rent & Bills`) matching the page title (`Pay Rent With Credit Card Online India`).
- **Actual Result:** The header button is labeled `Pay Tuition Fee`, and the legacy `/pay-property-rent-online` URL redirects to `/pay-rent-bills-online`, which can confuse tenants looking for the Rent Payment feature.
