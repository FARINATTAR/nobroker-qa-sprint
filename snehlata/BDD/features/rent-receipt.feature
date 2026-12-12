Feature: NoBroker rent receipt generator
  As a tenant
  I want to use the rent receipt generator
  So that I can create rent receipts and check form validation

  Background:
    Given I open the rent receipt generator

  @positive @rentReceipt @RR_01
  Scenario: RR_01 - Verify all rent receipt fields are displayed
    Then all rent receipt form fields are visible

  @positive @rentReceipt @RR_02
  Scenario: RR_02 - Verify the country code
    Then the phone country code from test data is displayed

  @positive @ddt @json @rentReceipt @RR_03
  Scenario: RR_03 - Generate a rent receipt with valid details
    When I fill the rent receipt form with valid details
    Then the form is populated with the valid test data
    And I submit the rent receipt form
    Then rent receipt output is visible

  @negative @ddt @json @rentReceipt @RR_04
  Scenario: RR_04 - Reject submission when required fields are empty
    When I submit the rent receipt form
    But a required field message is visible

  @negative @ddt @json @rentReceipt @RR_05
  Scenario: RR_05 - Enter an invalid phone number
    When I enter the invalid tenant phone from test data
    But the tenant phone field contains the invalid test value

  @parameterized @rentReceipt @RR_06
  Scenario Outline: RR_06 - Check rent amount input for different values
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

  @negative @ddt @json @rentReceipt @RR_07
  Scenario: RR_07 - Check a date range where the end date is earlier
    When I enter the invalid date range from test data
    But both receipt date fields are visible

  @positive @ddt @json @rentReceipt @RR_08
  Scenario: RR_08 - Submit a valid owner PAN
    Given I fill the rent receipt form with valid details
    When I enter the valid owner PAN from test data
    Then the owner PAN field contains the valid test PAN
    When I submit the rent receipt form

  @negative @ddt @json @rentReceipt @RR_09
  Scenario: RR_09 - Reject an invalid owner PAN
    When I enter the invalid owner PAN from test data
    And I submit the rent receipt form
    But an invalid PAN message is visible

  @positive @rentReceipt @RR_10
  Scenario: RR_10 - Check for a PDF download after submitting valid details
    Given I fill the rent receipt form with valid details
    When I submit the rent receipt form and wait for a PDF download
    Then any downloaded file is a PDF
