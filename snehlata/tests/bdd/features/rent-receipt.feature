Feature: NoBroker rent receipt generator
  As a tenant
  I want to use the rent receipt generator
  So that I can create rent receipts and check form validation

  Background:
    Given I open the rent receipt generator

  Scenario: Verify all rent receipt fields are displayed
    Then all rent receipt form fields are visible

  Scenario: Verify the country code
    Then the phone country code is "+91"

  Scenario: Generate a rent receipt with valid details
    When I fill the rent receipt form with valid details
    And I submit the rent receipt form
    Then rent receipt output is visible

  Scenario: Show required field validation when submitting an empty form
    When I submit the rent receipt form
    Then a required field message is visible

  Scenario: Enter an invalid phone number
    When I enter "abc123" as the tenant phone number
    Then the tenant phone field contains "abc123"

  Scenario: Check zero and negative rent amounts
    When I enter "0" as the rent amount
    Then the rent amount field is empty
    When I enter "-5000" as the rent amount
    Then the rent amount field contains "-5,000"

  Scenario: Check a date range where the end date is earlier
    When I enter "2026-04-30" as the receipt start date
    And I enter "2026-04-01" as the receipt end date
    Then both receipt date fields are visible

  Scenario: Submit a valid owner PAN
    Given I fill the rent receipt form with valid details
    When I enter "ABCDE1234F" as the owner PAN
    Then the owner PAN field contains "ABCDE1234F"
    When I submit the rent receipt form

  Scenario: Show validation for an invalid owner PAN
    When I enter "123ABC" as the owner PAN
    And I submit the rent receipt form
    Then an invalid PAN message is visible

  Scenario: Check for a PDF download after submitting valid details
    Given I fill the rent receipt form with valid details
    When I submit the rent receipt form and wait for a PDF download
    Then any downloaded file is a PDF
