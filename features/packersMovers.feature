@Functional @PackersMovers
Feature: TS_PackersMovers Packers and Movers
  As a guest user on NoBroker
  I want to enter and validate shifting details
  So that I can check moving options without logging in

  # PM_01: Positive - Static Scenario
  @PM_01 @Positive @Static @Automated
  Scenario: PM_01 - Verify Packers and Movers page opens without logging in
    Given test case "PM_01" starts for "Packers and Movers"
    When the user executes the documented actions for "PM_01"
    Then the expected result "The Packers and Movers page and quote form are visible to a guest." for "PM_01" should be verified

  # PM_03: Positive - Static Scenario
  @PM_03 @Positive @Static @Automated
  Scenario: PM_03 - Verify Within City pickup and drop locations
    Given test case "PM_03" starts for "Packers and Movers"
    When the user executes the documented actions for "PM_03"
    Then the expected result "Pickup and drop localities are accepted and the flow moves forward." for "PM_03" should be verified

  # PM_04: Positive - Parametrized Scenario
  @PM_04 @Positive @Parametrized @Automated
  Scenario: PM_04 - Verify Between Cities shifting details
    Given test case "PM_04" starts for "Packers and Movers"
    When the user executes the documented actions for "PM_04"
    Then the expected result "Both cities are selected and Check Prices moves to the next step." for "PM_04" should be verified

  # PM_12: Negative - Static Scenario
  @PM_12 @Negative @Static @Automated
  Scenario: PM_12 - Verify empty pickup and drop locations are rejected
    Given test case "PM_12" starts for "Packers and Movers"
    When the user executes the documented actions for "PM_12"
    Then the expected result "Validation errors appear and the form does not proceed." for "PM_12" should be verified
