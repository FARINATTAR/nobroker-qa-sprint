# Test Scenarios — Home Loan & EMI Calculator

**Application:** NoBroker (`https://www.nobroker.in/home-loan`)  
**Owner:** Farin  
**Total Scenarios:** 5 (`10` Test Cases each = `50` Test Cases total)

| TestScenarioID | Requirement ID | Test Scenario Description | Type of Testing | Possible No. of TestCases | Test Case Details |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TS_HomeLoan_01** | REQ_HL_01 | Check the Home Loan page, city selection popup, popup behaviour and invalid URL handling. | Functional Testing | 10 | 1. Open Home Loan page from Home Page and directly.<br>2. Check city selection popup behaviour and EMI section visibility.<br>3. Check invalid URL and background click while popup is open. |
| **TS_HomeLoan_02** | REQ_HL_02 | Check EMI Calculator input boxes (Loan Amount, Interest Rate, Tenure) with valid and invalid values. | Functional Testing | 10 | 1. Check default values and enter valid Loan Amount, Interest Rate, and Tenure.<br>2. Try entering `0`, negative numbers, letters, and leaving the box empty. |
| **TS_HomeLoan_03** | REQ_HL_03 | Check EMI calculation, Principal/Interest total, login prompt, and extreme values. | Functional Testing | 10 | 1. Check Monthly EMI, Principal, Interest, and Total Repayment values.<br>2. Check login prompt for logged-out users, `0%` interest rate, `100` years tenure, and special characters. |
| **TS_HomeLoan_04** | REQ_HL_04 | Check the Apply Now (Free Eligibility Check) form fields and error messages. | Functional Testing | 10 | 1. Open Apply Now form and fill valid Name, Mobile, Email, City, Loan Amount, and Property status.<br>2. Check error messages for short mobile number, wrong email, and blank submit. |
| **TS_HomeLoan_05** | REQ_HL_05 | Check Banking Partners list, FAQ section, NoBroker logo click, page refresh, and wrong sub-page link. | Functional Testing | 10 | 1. Check bank cards, Show more/fewer banks buttons, and FAQ open/close.<br>2. Check clicking NoBroker logo, page refresh, and wrong sub-page link. |
