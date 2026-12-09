# User Stories & Functions to Test — Home Loan & EMI Calculator

**Application:** NoBroker (`https://www.nobroker.in/home-loan`)  
**Owner:** Farin  
**Module:** Home Loan & EMI Calculator  

---

## 1. User Stories

| Issue Type | Summary | Priority |
| :--- | :--- | :--- |
| **Epic 1** | NoBroker - Home Loan & EMI Calculator | High |
| **Story 1** | As a user, I want to open the Home Loan page and select my city so I can check home loan options. | High |
| **Story 2** | As a user, I want to enter Loan Amount, Interest Rate, and Tenure in the EMI Calculator to check my monthly EMI. | High |
| **Sub story 1** | Check that the EMI Calculator handles `0`, negative numbers, letters, out-of-range values, and blank fields properly. | Medium |
| **Sub story 2** | Check that monthly EMI updates properly and logged-out users see a login prompt when editing EMI inputs. | Medium |
| **Story 3** | As a user, I want to check loan eligibility using Apply Now, compare banks, and read FAQs on the Home Loan page. | High |

---

## 2. Functions Tested

1. **Home Loan Page Navigation & City Popup** (Opening `/home-loan`, `Select your property City` popup, background click blocking, invalid URL handling)
2. **EMI Calculator Input Validation** (Default values, valid Loan Amount / Interest Rate / Tenure, `0`, negative values, alphabets, empty fields)
3. **EMI Calculation & Edge Cases** (Monthly EMI, Principal + Interest = Total Repayment, login prompt for logged-out users, `0%` interest rate, `100` years tenure, special characters)
4. **Apply Now Eligibility Form** (Valid Full Name, Mobile, Email, City, Loan Amount, Property Finalized selection, and error messages for short mobile, wrong email, and blank submit)
5. **Banking Partners, FAQs & Page Links** (`Show 4 more banks & NBFCs` / `Show fewer banks`, FAQ expand/collapse, NoBroker logo navigation, page refresh, invalid sub-page link)
