@Functional @TS_HomeLoan_02 @ts02
Feature: NoBroker Home Loan EMI Calculator
  As a user on NoBroker Home Loan
  I want to verify the EMI Calculator with valid, invalid, parametrized, and Excel data
  So that monthly EMI calculations work accurately and handle edge cases

  Background:
    Given the user opens the NoBroker Home Loan page
    And the user selects city "Mumbai" if the city popup appears

  # TC_HL_11: Positive - Static Scenario
  @Smoke @Functional @Positive @Static
  Scenario: Verify default values in the EMI Calculator
    When the user scrolls to the EMI Calculator section
    Then the default Loan Amount, Interest Rate, and Tenure should be displayed

  # TC_HL_12, TC_HL_13, TC_HL_14: Positive - Parametrized Scenario Outline
  @Regression @Functional @Positive @Parametrized
  Scenario Outline: Calculate EMI with valid Loan Amount, Interest Rate, and Tenure
    When the user enters Loan Amount "<loanAmount>", Interest Rate "<interestRate>", and Tenure "<tenure>"
    Then the EMI Calculator should accept the values and display the Monthly EMI section

    Examples:
      | loanAmount | interestRate | tenure |
      | 5000000    | 8.5          | 20     |
      | 3500000    | 9.0          | 15     |

  # TC_HL_17, TC_HL_18, TC_HL_19: Negative - DataTable Scenario
  @Regression @Functional @Negative @DataTable
  Scenario: Verify EMI Calculator handles invalid inputs properly
    When the user tests the following invalid Loan Amount inputs:
      | inputValue |
      | -500000    |
      | abc        |
      | 0          |
    Then the Loan Amount field should not accept negative or alphabetic values

  # TC_HL_20: Negative - Static Scenario (Blank Field)
  @Regression @Functional @Negative @Static
  Scenario: Verify EMI Calculator handles blank Loan Amount field
    When the user clears the Loan Amount field
    Then the Loan Amount field should be empty or reset safely

  # TC_HL_15, TC_HL_16: Positive - Data-Driven from Excel
  @Regression @Functional @Positive @DataDriven
  Scenario: Verify EMI Calculator using Excel test data
    When the user enters EMI details from Excel sheet "EMIData"
    Then the EMI Calculator should display the Monthly EMI section for all Excel rows
