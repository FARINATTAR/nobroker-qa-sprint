@Functional @Blog
Feature: TS_Blog NoBroker Blog
  As a guest user on NoBroker
  I want to browse and search blog content
  So that I can read articles without logging in

  # BL_01: Positive - Static Scenario
  @BL_01 @Positive @Static @Automated
  Scenario: BL_01 - Verify Blog opens without logging in
    Given the guest opens the NoBroker Blog page
    Then the Blog page should be displayed without a login popup

  # BL_03: Positive - Excel-driven Scenario
  @BL_03 @Positive @DataDriven @Excel @Automated
  Scenario Outline: BL_03 - Verify filtering blog articles by category from Excel
    Given the guest opens the NoBroker Blog page
    When the guest selects category from Excel file "<fileName>", sheet "<sheetName>", and cell "<cellRef>"
    Then the category heading from Excel should be displayed

    Examples:
      | fileName             | sheetName      | cellRef |
      | blogCategories.xlsx  | BlogCategories | A2      |
      | blogCategories.xlsx  | BlogCategories | A3      |

  # BL_04: Positive - Static Scenario
  @BL_04 @Positive @Static @Automated
  Scenario: BL_04 - Verify opening and reading a complete blog article
    Given the guest opens the NoBroker Blog page
    When the guest opens the first visible blog article
    Then the article headline, readable text, and images should be displayed without a login popup

  # BL_12: Negative - Static Scenario
  @BL_12 @Negative @Static @Automated
  Scenario: BL_12 - Verify meaningless blog search shows a friendly message
    Given the guest opens the NoBroker Blog page
    When the guest searches for invalid text "xqz987@#$%"
    Then no matching search results should be displayed and the Blog page should remain usable
