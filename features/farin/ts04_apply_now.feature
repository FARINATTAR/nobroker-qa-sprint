Feature: TS_HomeLoan_04 Apply Now Eligibility Form
  As a user on NoBroker Home Loan
  I want to fill the Apply Now eligibility form with valid and invalid details
  So that valid details are accepted and invalid submissions are blocked

  Background:
    Given the user opens the NoBroker Home Loan page
    And the user selects city "Mumbai" if the city popup appears

  # TC_01: Positive - Data-Driven from Excel
  @ts04 @positive @datadriven
  Scenario: Fill Apply Now form with valid details from Excel
    When the user fills Apply Now form from Excel file "data/farin/testData.xlsx" and sheet "ApplyNowData"
    Then the Apply Now form fields should contain the entered valid details

  # TC_02: Negative - DataTable Scenario
  @ts04 @negative @datatable
  Scenario: Verify Apply Now form blocks invalid mobile and email
    When the user fills Apply Now form with invalid details and submits:
      | name       | mobile | email |
      | Farin Test | 12345  | test@ |
    Then the Apply Now form should show the invalid mobile caution message
    But it should not submit and stay on Home Loan page

  # TC_03: Negative - Static Scenario (Blank Submit)
  @ts04 @negative @static
  Scenario: Verify Apply Now form blocks blank submission
    When the user clicks Apply Now without filling any fields
    Then the Apply Now form should show validation caution messages
    But it should not submit and stay on Home Loan page
