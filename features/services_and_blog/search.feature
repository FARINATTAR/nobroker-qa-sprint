@Functional @PropertySearch
Feature: TS_PropertySearch NoBroker Property Search
  As a guest user on NoBroker
  I want to search and filter property listings
  So that I can find homes matching my requirements

  # SF_01: Positive - Static Scenario
  @SF_01 @Positive @Static @Automated
  Scenario: SF_01 - Search Buy properties by city and landmark
    Given the user opens the NoBroker home page
    When the user selects the "Buy" property category
    And the user selects city "Bangalore"
    And the user enters and selects landmark "Indiranagar"
    And the user clicks the Search button
    Then search results matching "/property/sale/bangalore" should be displayed

  # SF_02: Positive - Static Scenario
  @SF_02 @Positive @Static @Automated
  Scenario: SF_02 - Verify Buy, Rent, and Commercial search controls
    Given the user opens the NoBroker home page
    When the user selects the "Buy" property category
    Then the Buy, Rent, Commercial tabs and search controls should be visible

  # SF_03: Positive - Parametrized Scenario
  @SF_03 @Positive @Parametrized @Automated
  Scenario: SF_03 - Verify city selection updates locality suggestions
    Given the user opens the NoBroker home page
    When the user enters landmarks from search test data for each city and category
    Then locality suggestions should be selectable for each configured city

  # SF_04: Positive - Static Scenario
  @SF_04 @Positive @Static @Automated
  Scenario: SF_04 - Search rental properties under the Rent tab
    Given the user opens the NoBroker home page
    When the user selects the "Rent" property category
    And the user selects city "Bangalore"
    And the user enters and selects landmark "Whitefield"
    And the user clicks the Search button
    Then search results matching "/property/rent/bangalore" should be displayed

  # SF_05: Positive - Static Scenario
  @SF_05 @Positive @Static @Automated
  Scenario: SF_05 - Search commercial properties
    Given the user opens the NoBroker home page
    When the user selects the "Commercial" property category
    And the user selects city "Pune"
    And the user enters and selects landmark "Hinjewadi"
    And the user clicks the Search button
    Then search results matching "/property/commercial/rent" should be displayed

  # SF_07: Positive - Static Scenario
  @SF_07 @Positive @Static @Automated
  Scenario: SF_07 - Verify BHK filter narrows property results
    Given the user opens the Buy property search results page
    When the user selects BHK type "2 BHK"
    Then filtered property listings should remain displayed

  # SF_12: Negative - Static Scenario
  @SF_12 @Negative @Static @Automated
  Scenario: SF_12 - Verify search is blocked when locality is empty
    Given the user opens the NoBroker home page
    When the user selects the "Buy" property category
    And the user clicks the Search button without entering a locality
    Then the user should remain on the NoBroker home page
    And the locality search input should remain empty
