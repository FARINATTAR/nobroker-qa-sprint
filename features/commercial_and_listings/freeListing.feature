@TS_FreeListing_04
Feature: Functional Testing - NoBroker Free Property Listing

  @TC_FL_01 @Positive
  Scenario: TC_FL_01 Functional Testing - Open Free Property Listing page from homepage
    Given I open the NoBroker homepage
    When I click on Post Free Property Ad
    Then the Free Property Listing page should open

  @TC_FL_02 @Positive
  Scenario: TC_FL_02 Functional Testing - Check Ad Type changes for Residential and Commercial
    Given I open the Free Property Listing page
    When I choose property type for "DD_FL_02_01"
    Then Ad Type list should match "DD_FL_02_01"
    When I choose property type for "DD_FL_02_02"
    Then Ad Type list should match "DD_FL_02_02"
    When I choose property type for "DD_FL_02_01"
    Then Ad Type list should match "DD_FL_02_01"

  @TC_FL_03 @Negative
  Scenario: TC_FL_03 Functional Testing - Check error on blank Name and Mobile
    Given I open the Free Property Listing page
    When I select city, property type, and ad type
    And I leave Name and Mobile blank
    And I click Start Posting Your Ad
    But form should not submit and should show blank field errors

  # @TC_FL_04 @Negative @KnownBug
  # Scenario Outline: TC_FL_04 Functional Testing - Check error for wrong mobile number
  #   Given I open the Free Property Listing page
  #   When I fill the property form with "<datasetId>"
  #   And I click Start Posting Your Ad
  #   But form should stay blocked and show error for "<datasetId>"
  #
  #   Examples:
  #     | datasetId   |
  #     | DD_FL_04_01 |
  #     | DD_FL_04_02 |
  #     | DD_FL_04_03 |

  @TC_FL_05 @Positive
  Scenario Outline: TC_FL_05 Functional Testing - Check Name field max character limit
    Given I open the Free Property Listing page
    When I type long name for "<datasetId>"
    Then Name box should allow only max length for "<datasetId>" without UI breaking

    Examples:
      | datasetId   |
      | DD_FL_05_01 |
      | DD_FL_05_02 |
      | DD_FL_05_03 |
