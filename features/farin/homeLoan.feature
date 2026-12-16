@Functional @TS_HomeLoan_02 @ts02
Feature: NoBroker Home Loan EMI Calculator
  I want to check how the EMI Calculator works on NoBroker
  So that I can see my monthly EMI for valid numbers and make sure wrong inputs are blocked

  Background:
    Given I open the NoBroker Home Loan page
    And I select "Mumbai" if the city popup shows up

  # TC_HL_11: Positive - Static Scenario
  @Smoke @Functional @Positive @Static
  Scenario: Check default values in the EMI Calculator
    When I scroll down to the EMI Calculator
    Then I should see default values in Loan Amount, Interest Rate, and Tenure

  # TC_HL_12, TC_HL_13, TC_HL_14: Positive - Parametrized Scenario Outline
  @Regression @Functional @Positive @Parametrized
  Scenario Outline: Check EMI calculation with different valid inputs
    When I type "<loanAmount>" in Loan Amount, "<interestRate>" in Interest Rate, and "<tenure>" in Tenure
    Then I should see the Monthly EMI section on the page

    Examples:
      | loanAmount | interestRate | tenure |
      | 5000000    | 8.5          | 20     |
      | 3500000    | 9.0          | 15     |

  # TC_HL_15, TC_HL_16: Positive - Data-Driven from Excel
  @Regression @Functional @Positive @DataDriven @Excel
  Scenario: Check EMI Calculator using data from Excel file
    When I test EMI calculation using Excel file "data/farin/testData.xlsx" and sheet "EMIData"
    Then I should see the Monthly EMI section for every Excel row

  # TC_HL_15, TC_HL_16: Positive - Data-Driven from JSON
  @Regression @Functional @Positive @DataDriven @JSON
  Scenario: Check EMI Calculator using data from JSON file
    When I test EMI calculation using JSON file "emiData.json"
    Then I should see the Monthly EMI section for every JSON row
