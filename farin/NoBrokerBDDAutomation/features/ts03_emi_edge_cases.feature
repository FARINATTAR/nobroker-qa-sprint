Feature: TS_HomeLoan_03 EMI Breakdown and Edge Cases
  As a user on NoBroker Home Loan
  I want to verify Monthly EMI breakdown and edge-case inputs
  So that extreme values and special characters are handled safely

  Background:
    Given the user opens the NoBroker Home Loan page
    And the user selects city "Mumbai" if the city popup appears

  # TC_01: Positive - Static Scenario (EMI, Principal & Interest breakdown)
  @ts03 @positive @static
  Scenario: Verify Monthly EMI, Principal, and Interest breakdown are displayed
    When the user enters Loan Amount "4000000", Interest Rate "8.5", and Tenure "20"
    Then Monthly EMI, Principal, and Interest labels should be visible

  # TC_02: Negative / Edge - Parametrized Scenario Outline (0% rate and 100 yrs tenure)
  @ts03 @negative @parametrized
  Scenario Outline: Verify EMI Calculator handles extreme Interest Rate and Tenure values
    When the user enters Loan Amount "3000000", Interest Rate "<rate>", and Tenure "<tenure>"
    Then the EMI Calculator should remain stable without crashing

    Examples:
      | rate | tenure |
      | 0    | 20     |
      | 8.5  | 100    |

  # TC_03: Negative - DataTable Scenario (Special characters)
  @ts03 @negative @datatable
  Scenario: Verify EMI Calculator rejects special characters in Loan Amount
    When the user enters special characters in Loan Amount:
      | specialInput |
      | @#$%         |
      | !!@@         |
    Then the Loan Amount field should not contain special characters
