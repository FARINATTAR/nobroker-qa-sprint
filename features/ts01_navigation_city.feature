Feature: TS_HomeLoan_01 Home Loan Navigation and City Popup
  As a user on NoBroker
  I want to navigate to the Home Loan page, select my city, and handle invalid URLs
  So that I can view home loan options for my city

  # TC_01: Positive - Static Scenario
  @ts01 @positive @static
  Scenario: Open Home Loan page from NoBroker Home Page
    Given the user opens the NoBroker Home Page
    When the user navigates to the Home Loan section
    Then the user should be on the Home Loan page

  # TC_02: Positive - Parametrized Scenario Outline
  @ts01 @positive @parametrized
  Scenario Outline: Select city in popup and verify EMI Calculator section
    Given the user opens the NoBroker Home Loan page
    When the user selects city "<city>" if the city popup appears
    Then the EMI Calculator section should be visible

    Examples:
      | city      |
      | Mumbai    |
      | Bangalore |

  # TC_03: Negative - Static Scenario
  @ts01 @negative @static
  Scenario: Verify invalid Home Loan URL handling
    When the user opens an invalid Home Loan URL
    Then the EMI Calculator should not be displayed on the invalid page
