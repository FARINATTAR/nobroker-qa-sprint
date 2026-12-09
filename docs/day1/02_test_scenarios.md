# Sprint Day 1 — Manual Test Scenarios (Positive & Negative)

**Application:** NoBroker (`https://www.nobroker.in/`)  
**Total Scenarios:** 10 (6 Positive, 4 Negative) across 4+ pages

| Scenario ID | User Story | Page / Module | Test Scenario Description | Type | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TS_01** | US-01 | Home Page | Verify Home Page loads with expected title, `Rent` tab selected by default, and city dropdown options. | Positive | High |
| **TS_02** | US-01 | Home Page | Verify searching for rental properties by selecting City (`Bangalore`) and valid Locality (`Koramangala`) navigates to Listings Page. | Positive | High |
| **TS_03** | US-01 | Home Page | Verify validation alert is displayed when clicking `Search` without entering any locality. | Negative | High |
| **TS_04** | US-01 | Home Page | Verify switching search tab from `Rent` to `Buy` or `Commercial` updates available sub-options. | Positive | Medium |
| **TS_05** | US-02 | Search & Listings Page | Verify applying `2 BHK` filter updates the URL query parameter and reduces/updates property listing count. | Positive | High |
| **TS_06** | US-02 | Search & Listings Page | Verify `Reset` button clears applied filters and restores original search results. | Positive | Medium |
| **TS_07** | US-03 | Property Details Page | Verify clicking a property card opens the Property Details page in a new tab with Overview, Amenities, and Contact section. | Positive | High |
| **TS_08** | US-03 | Property Details Page | Verify inactive/rented-out listings are either excluded from active search or clearly marked before opening details. | Negative | High |
| **TS_09** | US-04 | Login / Get Owner Details Modal | Verify clicking `Get Owner Details` on an active listing opens the authentication modal and rejects invalid mobile numbers. | Negative | High |
| **TS_10** | US-05 / US-06 | Post Property & Pay Bills Pages | Verify `For Property owners` and `Pay Tuition Fee` header links navigate to their respective pages and render expected forms/options. | Positive | Medium |
