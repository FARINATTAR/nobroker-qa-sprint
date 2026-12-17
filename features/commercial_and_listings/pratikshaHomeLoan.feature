@TS_HomeLoan_02
Feature: Functional Testing - NoBroker Home Loan Eligibility Calculator

  @TC_HL_01 @Positive @Static
  Scenario: TC_HL_01 Functional Testing - Check Home Loan Eligibility Calculator page loads
    Given I open the Home Loan Eligibility Calculator page
    When I scroll to the eligibility calculator section
    Then the calculator inputs and eligibility section should be visible

  # @TC_HL_02 @Negative @Dynamic @KnownBug
  # Scenario: TC_HL_02 Functional Testing - Check error on blank Check Eligibility form
  #   Given I open the Home Loan Eligibility Calculator page
  #   When I keep Name and Mobile blank on the Check Eligibility form
  #   And I click Check Eligibility
  #   But it should show name and mobile errors instead of opening login popup

  @TC_HL_03 @Positive @DataDriven @Parameterized
  Scenario Outline: TC_HL_03 Functional Testing - Check loan recalculation when inputs change
    Given I open the Home Loan Eligibility Calculator page
    When I enter the starting loan values for "<datasetId>"
    And I update the loan values for "<datasetId>"
    Then the eligible loan amount should increase for "<datasetId>"

    Examples:
      | datasetId   |
      | DD_HL_03_01 |
      | DD_HL_03_02 |

  @TC_HL_04 @Negative @DataDriven
  Scenario Outline: TC_HL_04 Functional Testing - Check calculator with zero monthly income
    Given I open the Home Loan Eligibility Calculator page
    When I enter monthly income "<datasetId>"
    But eligible loan amount should become zero for "<datasetId>"

    Examples:
      | datasetId   |
      | DD_HL_04_01 |

  # @TC_HL_04 @Negative @DataDriven @KnownBug
  # Scenario Outline: TC_HL_04 Functional Testing - Check negative monthly income is not allowed
  #   Given I open the Home Loan Eligibility Calculator page
  #   When I enter monthly income "<datasetId>"
  #   But negative monthly income should be rejected or show an error for "<datasetId>"
  #
  #   Examples:
  #     | datasetId   |
  #     | DD_HL_04_02 |
  #     | DD_HL_04_03 |

  @TC_HL_05 @Negative @DataDriven @Parameterized
  Scenario Outline: TC_HL_05 Functional Testing - Check zero and alphabet input in interest rate
    Given I open the Home Loan Eligibility Calculator page
    When I enter interest rate for "<datasetId>"
    But invalid interest rate "<datasetId>" should be handled properly

    Examples:
      | datasetId   |
      | DD_HL_05_01 |
      | DD_HL_05_02 |

  # @TC_HL_05 @Negative @DataDriven @KnownBug
  # Scenario Outline: TC_HL_05 Functional Testing - Check high interest rate limit warning
  #   Given I open the Home Loan Eligibility Calculator page
  #   When I enter interest rate for "<datasetId>"
  #   But an error should show when interest rate crosses limit for "<datasetId>"
  #
  #   Examples:
  #     | datasetId   |
  #     | DD_HL_05_03 |
  #     | DD_HL_05_04 |
