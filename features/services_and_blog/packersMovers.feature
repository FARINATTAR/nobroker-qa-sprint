@Functional @PackersMovers
Feature: TS_PackersMovers Packers and Movers
  As a guest user on NoBroker
  I want to enter and validate shifting details
  So that I can check moving options without logging in

  # PM_01: Positive - Static Scenario
  @PM_01 @Positive @Static @Automated
  Scenario: PM_01 - Verify Packers and Movers page opens without logging in
    Given the user opens the Packers and Movers page directly
    Then the Packers and Movers page and shifting form should be visible

  # PM_03: Positive - Static Scenario
  @PM_03 @Positive @Static @Automated
  Scenario: PM_03 - Verify Within City pickup and drop locations
    Given the user opens the Packers and Movers page directly
    When the user selects Within City shifting in "Bangalore" from "Koramangala" to "Whitefield"
    And the user checks shifting prices
    Then the next booking step should be displayed

  # PM_04: Positive - Parametrized Scenario
  @PM_04 @Positive @Parametrized @Automated
  Scenario: PM_04 - Verify Between Cities shifting details
    Given the user opens the Packers and Movers page directly
    When the user selects Between Cities shifting from "Pune" to "Mumbai"
    And the user selects a shifting date if one is available
    And the user checks shifting prices
    Then the next booking step should be displayed

  # PM_12: Negative - Static Scenario
  @PM_12 @Negative @Static @Automated
  Scenario: PM_12 - Verify empty pickup and drop locations are rejected
    Given the user opens the Packers and Movers page directly
    When the user selects Within City shifting in "Bangalore"
    And the user checks shifting prices
    Then validation errors for pickup and drop locations should be displayed
