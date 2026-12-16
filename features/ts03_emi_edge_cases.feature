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
