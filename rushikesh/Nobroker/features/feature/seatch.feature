@Functional @PropertySearch
Feature: TS_PropertySearch NoBroker Property Search
  As a guest user on NoBroker
  I want to search and filter property listings
  So that I can find homes matching my requirements

  # SF_01: Positive - Static Scenario
  @SF_01 @Positive @Static @Automated
  Scenario: SF_01 - Search Buy properties by city and landmark
    Given test case "SF_01" starts for "Property Search"
    When the user executes the documented actions for "SF_01"
    Then the expected result "Buy properties near the selected city and landmark are displayed." for "SF_01" should be verified

  # SF_02: Positive - Static Scenario
  @SF_02 @Positive @Static @Automated
  Scenario: SF_02 - Verify Buy, Rent, and Commercial search controls
    Given test case "SF_02" starts for "Property Search"
    When the user executes the documented actions for "SF_02"
    Then the expected result "All three tabs and search controls are visible and usable for guests." for "SF_02" should be verified

  # SF_03: Positive - Parametrized Scenario
  @SF_03 @Positive @Parametrized @Automated
  Scenario: SF_03 - Verify city selection updates locality suggestions
    Given test case "SF_03" starts for "Property Search"
    When the user executes the documented actions for "SF_03"
    Then the expected result "Locality suggestions belong to the selected city." for "SF_03" should be verified

  # SF_04: Positive - Static Scenario
  @SF_04 @Positive @Static @Automated
  Scenario: SF_04 - Search rental properties under the Rent tab
    Given test case "SF_04" starts for "Property Search"
    When the user executes the documented actions for "SF_04"
    Then the expected result "Rental homes load with rent, deposit, BHK, and furnishing details." for "SF_04" should be verified

  # SF_05: Positive - Static Scenario
  @SF_05 @Positive @Static @Automated
  Scenario: SF_05 - Search commercial properties
    Given test case "SF_05" starts for "Property Search"
    When the user executes the documented actions for "SF_05"
    Then the expected result "Commercial listings appear for the selected locality." for "SF_05" should be verified

  # SF_07: Positive - Static Scenario
  @SF_07 @Positive @Static @Automated
  Scenario: SF_07 - Verify BHK filter narrows property results
    Given test case "SF_07" starts for "Property Search"
    When the user executes the documented actions for "SF_07"
    Then the expected result "Property results are filtered to the selected BHK type." for "SF_07" should be verified

  # SF_12: Negative - Static Scenario
  @SF_12 @Negative @Static @Automated
  Scenario: SF_12 - Verify search is blocked when locality is empty
    Given test case "SF_12" starts for "Property Search"
    When the user executes the documented actions for "SF_12"
    Then the expected result "Search remains blocked and the user stays on the Home Page." for "SF_12" should be verified

  # SF_13: Positive - Excel data-driven scenario
  @SF_13 @Positive @DataDriven @Excel @Automated
  Scenario: SF_13 - Validate property search using Excel data
    Given I read test data from sheet "SearchScenarios" at row "2"
    And the user opens the NoBroker home page
    When I select the property category from column "category"
    And I select the city from column "city"
    And I enter and select the landmark from column "landmark"
    And I click the Search button
    Then I verify the result from column "expectedUrlPart"
