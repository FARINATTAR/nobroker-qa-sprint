# Positive test case: supplies valid input and checks the expected form result.
# Negative test case: supplies missing or invalid input and checks validation.
# Parameterized test: reuses one Scenario Outline with values from its Examples rows.
# DDT (Data-Driven Testing): runs the same test logic against multiple data rows.
# JSON/Excel DDT cases are also implemented in BDD/tests/TestScript/DataDriven.spec.js
# using data files in BDD/test-data.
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

  @positive @ddt @json
  Scenario: Generate a rent receipt with valid details
    When I fill the rent receipt form with valid details
    Then the form is populated with the valid test data
    And I submit the rent receipt form
    Then rent receipt output is visible

  @negative @ddt @json
  Scenario: Reject submission when required fields are empty
    When I submit the rent receipt form
    Then a required field message is visible

  @negative @ddt @json
  Scenario: Enter an invalid phone number
    When I enter the invalid tenant phone from test data
    Then the tenant phone field contains the invalid test value

  @parameterized
  Scenario Outline: Check rent amount input for different values
    When I enter "<amount>" as the rent amount
    Then the rent amount field displays "<displayValue>"

    @positive
    Examples: Valid rent amount
      | amount | displayValue |
      | 15000  | 15,000       |

    @negative
    Examples: Zero and negative rent amounts
      | amount | displayValue |
      | 0      |              |
      | -5000  | -5,000       |

  @negative @ddt @json
  Scenario: Check a date range where the end date is earlier
    When I enter the invalid date range from test data
    Then both receipt date fields are visible

  @positive @ddt @json
  Scenario: Submit a valid owner PAN
    Given I fill the rent receipt form with valid details
    When I enter the valid owner PAN from test data
    Then the owner PAN field contains the valid test PAN
    When I submit the rent receipt form

  @negative @ddt @json
  Scenario: Reject an invalid owner PAN
    When I enter the invalid owner PAN from test data
    And I submit the rent receipt form
    Then an invalid PAN message is visible

  Scenario: Check for a PDF download after submitting valid details
    Given I fill the rent receipt form with valid details
    When I submit the rent receipt form and wait for a PDF download
    Then any downloaded file is a PDF
