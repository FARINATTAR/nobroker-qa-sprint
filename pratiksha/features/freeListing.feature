@TS_FreeListing_04
Feature: Functional Testing - NoBroker Free Property Listing

  @TC_FL_01 @Positive
  Scenario: TC_FL_01 Functional Testing - Verify Post Free Property Ad navigation from homepage
    Given I open the NoBroker homepage
    When I click the Post Free Property Ad button
    Then the Free Property Listing page should open

  @TC_FL_03 @Positive
  Scenario: TC_FL_03 Functional Testing - Verify Ad Type updates between Residential and Commercial
    Given I open the Free Property Listing page
    When I switch property type using dataset "DD_FL_03_01"
    Then the Ad Type options should match dataset "DD_FL_03_01"
    When I switch property type using dataset "DD_FL_03_02"
    Then the Ad Type options should match dataset "DD_FL_03_02"
    When I switch property type using dataset "DD_FL_03_01"
    Then the Ad Type options should match dataset "DD_FL_03_01"

  @TC_FL_04 @Negative
  Scenario: TC_FL_04 Functional Testing - Verify blank Name and Mobile validation
    Given I open the Free Property Listing page
    When I select city and property details for blank validation
    And I leave Name and Mobile Number empty
    And I click the Start Posting button
    But form submission should stay blocked with blank Name and Mobile errors

  # @TC_FL_06 @Negative @KnownBug
  # Scenario Outline: TC_FL_06 Functional Testing - Verify invalid mobile number error message
  #   Given I open the Free Property Listing page
  #   When I fill the listing form using dataset "<datasetId>"
  #   And I click the Start Posting button
  #   But form submission should stay blocked and display error for "<datasetId>"
  #
  #   Examples:
  #     | datasetId   |
  #     | DD_FL_06_01 |
  #     | DD_FL_06_02 |
  #     | DD_FL_06_03 |

  @TC_FL_09 @Positive
  Scenario Outline: TC_FL_09 Functional Testing - Verify Name field maximum length limit
    Given I open the Free Property Listing page
    When I enter the name input for dataset "<datasetId>"
    Then the Name field should enforce the expected max length for "<datasetId>" without breaking layout

    Examples:
      | datasetId   |
      | DD_FL_09_01 |
      | DD_FL_09_02 |
      | DD_FL_09_03 |
