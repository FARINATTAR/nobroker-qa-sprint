# Sprint Day 1 — User Stories & Functions to Test

**Application:** NoBroker (`https://www.nobroker.in/`)  
**Scope:** Multi-page Manual Testing (Home Page → Search & Listings Page → Property Details Page → Login / Post Property / Pay Rent)

---

## 1. User Stories

| Story ID | Page / Module | User Story | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **US-01** | Home Page | As a property seeker, I want to select a city, search tab (`Buy`/`Rent`/`Commercial`), and enter a locality so that I can find matching properties without brokerage. | - City dropdown lists supported cities (default: `Bangalore`).<br>- Selecting a locality from autocomplete and clicking `Search` navigates to the Listings page.<br>- Clicking `Search` without a locality displays an alert banner (`PLEASE SELECT A LOCALITY WITHIN <CITY>`). |
| **US-02** | Search & Listings Page | As a user, I want to filter and sort search results by BHK type, rent range, furnishing, availability, and sort order so that I can narrow down relevant properties. | - Clicking a `BHK Type` filter (e.g., `2 BHK`) updates the URL (`type=BHK2`) and updates the results count.<br>- `Sort By` dropdown supports `NoBroker Rank`, `Rent (Low to High)`, `Rent (High to Low)`, etc.<br>- `Reset` clears all applied filters. |
| **US-03** | Property Details Page | As a user, I want to click on a property card from the listings page to view complete property details (overview, amenities, rent, deposit, and owner contact options). | - Clicking a listing title opens the Property Details page in a new tab.<br>- Page displays breadcrumbs, rent/deposit/built-up area, quick info grid, `Overview`, and `Amenities`. |
| **US-04** | Get Owner Details / Login Modal | As a user, I want to click `Get Owner Details` and authenticate with my mobile number so that I can contact the property owner directly. | - Clicking `Get Owner Details` opens the authentication modal with `+91` mobile number, Name, Email, and OTP fields.<br>- Entering an invalid mobile number (e.g., `123`) blocks submission and shows `Please enter valid phone number`. |
| **US-05** | Post Your Property Page | As a property owner, I want to navigate to `For Property owners` / `Post Free Property Ad` so that I can list my residential or commercial property for free. | - Clicking `For Property owners` navigates to `/list-your-property-for-rent-sale`.<br>- Form includes `Name`, `Email`, `Mobile Number`, `City`, `Property type` (`Residential`, `Commercial`, `Land/Plot`), and `Property Ad Type` (`Rent`, `Resale`, `PG/Hostel`, `Flatmates`). |
| **US-06** | Pay Rent / Bills Page | As a tenant, I want to access the payment section from the header so that I can pay rent or tuition fees via credit card. | - Clicking `Pay Tuition Fee` / navigating to `/pay-property-rent-online` loads `/pay-rent-bills-online`.<br>- Page displays `Payments via Credit Card` and `Pay Your Expenses` (`Tuition Fee`, `Rent Payment`). |

---

## 2. Functions to Test

1. **Home Page Navigation & Search Validation** (`Buy` / `Rent` / `Commercial` tabs, City selector, Locality autocomplete, Empty search validation)
2. **Search Results & Dynamic Filtering** (`BHK Type`, `Rent Range` slider, `Availability`, `Preferred Tenants`, `Property Type`, `Furnishing`, `Parking`, `Sort By`, `Reset`)
3. **Property Details Inspection** (New-tab navigation, Breadcrumbs, Media tabs `Photos`/`Location`, Quick Info Grid, `Contact` & `Schedule Visit` actions)
4. **Authentication & Lead Capture Modal** (`Get Owner Details` modal trigger, Mobile number format validation, OTP prompt)
5. **Property Owner Listing Flow** (`For Property owners` navigation, Ad type & property type selection)
6. **Header & Payment Navigation** (`Pay Tuition Fee` / `Pay Rent` redirect and expense options)
