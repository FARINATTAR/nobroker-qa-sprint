# Sprint Day 2 — Test Case Execution Results

**Application:** NoBroker (`https://www.nobroker.in/`)  
**Execution Date:** 2026-12-08  
**Browser / Environment:** Google Chrome (Desktop), Windows  
**Total Executed:** 15 | **Passed:** 13 | **Failed:** 2 | **Pass Rate:** 86.7%

| TC ID | Test Case Title | Type | Expected Result | Actual Result | Status | Defect ID |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC_01** | Verify Home Page load and default selections | Positive | Title matches NoBroker Home Page; `Rent` and `Bangalore` selected by default. | Home Page loaded with exact expected title; `Rent` tab and `Bangalore` city selected by default. | **Pass** | - |
| **TC_02** | Verify City dropdown contains major Indian cities | Positive | Dropdown displays `Mumbai`, `Bangalore`, `Pune`, `Chennai`, `Hyderabad`, `Delhi`, etc. | All 11 supported cities displayed accurately in dropdown. | **Pass** | - |
| **TC_03** | Verify valid rental property search by city and locality | Positive | Navigates to `/property/rent/bangalore/Koramangala...` with matching listings. | Navigated to expected URL; 314 rental properties displayed for Koramangala. | **Pass** | - |
| **TC_04** | Verify error alert on empty locality search | Negative | Navigation blocked; alert `PLEASE SELECT A LOCALITY WITHIN BANGALORE` shown. | Stayed on Home Page and displayed assertive alert `PLEASE SELECT A LOCALITY WITHIN BANGALORE`. | **Pass** | - |
| **TC_05** | Verify switching between `Rent`, `Buy`, and `Commercial` tabs | Positive | Sub-options update dynamically without errors. | Tabs switched cleanly and updated corresponding search sub-options. | **Pass** | - |
| **TC_06** | Verify `2 BHK` filter updates listings and URL | Positive | URL updates with `type=BHK2`; `Filters 1` badge and filtered count appear. | URL updated with `&type=BHK2&pageNo=1`; heading updated from `314` to `117 - 2 BHK Apartments...`. | **Pass** | - |
| **TC_07** | Verify `Sort By` dropdown reorders listings | Positive | Dropdown offers `Rent (Low to High)` and reorders listings. | `Sort By` dropdown displayed all 6 sort options and reordered results when selected. | **Pass** | - |
| **TC_08** | Verify `Reset` button clears all active filters | Positive | `2 BHK` filter clears and full listing count is restored. | `Reset` cleared active filter selections and restored full search results. | **Pass** | - |
| **TC_09** | Verify clicking a property card opens Property Details in new tab | Positive | Opens Property Details page in new tab with breadcrumbs, Quick Info, `Overview`, `Amenities`. | Opened in new tab with breadcrumbs, Rent/Deposit/Sq.Ft, Quick Info Grid, `Overview`, and `Amenities`. | **Pass** | - |
| **TC_10** | Verify inactive/rented-out listing handling from search results | Negative | Active search results should exclude rented-out properties or clearly warn before opening. | `Kavin RBS Residency` appeared in active search results without an inactive badge, but details page showed `-Inactive` / `Property rented out` and non-interactive `Contact`. | **Fail** | **DEF_01** |
| **TC_11** | Verify `Get Owner Details` opens login modal on active listing | Positive | Opens `Get Owner Details` modal with `+91` Mobile, Name, Email, OTP fields. | Modal opened cleanly with all expected fields and `Get Owner Details` submit button. | **Pass** | - |
| **TC_12** | Verify invalid short mobile number in `Get Owner Details` modal | Negative | Submission blocked; inline error `Please enter valid phone number` shown. | Submission blocked and displayed `Please enter valid phone number`. | **Pass** | - |
| **TC_13** | Verify property card displays rent, deposit, built-up area, and action buttons | Positive | Card shows Rent, Maintenance, Deposit, Builtup, `Get Owner Details`, `Click to Shortlist`, `Report Abuse`. | All pricing fields and action buttons rendered accurately on the property card. | **Pass** | - |
| **TC_14** | Verify `For Property owners` navigation and form fields | Positive | Navigates to `/list-your-property-for-rent-sale` with owner listing form. | Page loaded (`Sell or Rent your Property For Free`) with all residential/commercial/ad type fields. | **Pass** | - |
| **TC_15** | Verify `Pay Tuition Fee` / Pay Rent navigation and redirect consistency | Negative | Header label and URL should clearly match Rent/Bills payment without confusing users. | Header button is labeled `Pay Tuition Fee` (not Pay Rent), and `/pay-property-rent-online` redirects to `/pay-rent-bills-online`. | **Fail** | **DEF_02** |
