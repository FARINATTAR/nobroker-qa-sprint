Feature: NoBroker rent receipt generator
  As a tenant
  I want to use the rent receipt generator
  So that I can create rent receipts and check form validation

  Background:
    Given I open the rent receipt generator

  Scenario: Verify all rent receipt fields are displayed
    Then all rent receipt form fields are visible

  Scenario: Verify the country code
    Then the phone country code from test data is displayed

  Scenario: Generate a rent receipt with valid details
    When I fill the rent receipt form with valid details
    Then the form is populated with the valid test data
    And I submit the rent receipt form
    Then rent receipt output is visible

  Scenario: Show required field validation when submitting an empty form
    When I submit the rent receipt form
    Then a required field message is visible

  Scenario: Enter an invalid phone number
    When I enter the invalid tenant phone from test data
    Then the tenant phone field contains the invalid test value

  Scenario: Check zero and negative rent amounts
    When I enter the zero rent amount from test data
    Then the rent amount field is empty
    When I enter the negative rent amount from test data
    Then the rent amount field contains the formatted negative test value

  Scenario: Check a date range where the end date is earlier
    When I enter the invalid date range from test data
    Then both receipt date fields are visible

  Scenario: Submit a valid owner PAN
    Given I fill the rent receipt form with valid details
    When I enter the valid owner PAN from test data
    Then the owner PAN field contains the valid test PAN
    When I submit the rent receipt form

  Scenario: Show validation for an invalid owner PAN
    When I enter the invalid owner PAN from test data
    And I submit the rent receipt form
    Then an invalid PAN message is visible

  Scenario: Check for a PDF download after submitting valid details
    Given I fill the rent receipt form with valid details
    When I submit the rent receipt form and wait for a PDF download
    Then any downloaded file is a PDF
