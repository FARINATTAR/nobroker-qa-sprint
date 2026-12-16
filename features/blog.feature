@Functional @Blog
Feature: TS_Blog NoBroker Blog
  As a guest user on NoBroker
  I want to browse and search blog content
  So that I can read articles without logging in

  # BL_01: Positive - Static Scenario
  @BL_01 @Positive @Static @Automated
  Scenario: BL_01 - Verify Blog opens without logging in
    Given test case "BL_01" starts for "Blog"
    When the user executes the documented actions for "BL_01"
    Then the expected result "The Blog home page opens for guests without a login wall." for "BL_01" should be verified

  # BL_03: Positive - Parametrized Scenario
  @BL_03 @Positive @Parametrized @Automated
  Scenario: BL_03 - Verify filtering blog articles by category
    Given test case "BL_03" starts for "Blog"
    When the user executes the documented actions for "BL_03"
    Then the expected result "Only articles matching the chosen category are shown." for "BL_03" should be verified

  # BL_04: Positive - Static Scenario
  @BL_04 @Positive @Static @Automated
  Scenario: BL_04 - Verify opening and reading a complete blog article
    Given test case "BL_04" starts for "Blog"
    When the user executes the documented actions for "BL_04"
    Then the expected result "The full article is readable for guests without requiring login." for "BL_04" should be verified

  # BL_12: Negative - Static Scenario
  @BL_12 @Negative @Static @Automated
  Scenario: BL_12 - Verify meaningless blog search shows a friendly message
    Given test case "BL_12" starts for "Blog"
    When the user executes the documented actions for "BL_12"
    Then the expected result "A friendly no-results message appears and the page does not crash." for "BL_12" should be verified

  # BL_13: Positive - Excel data-driven scenario
  @BL_13 @Positive @DataDriven @Excel @Automated
  Scenario: BL_13 - Validate blog category using Excel data
    Given I read test data from sheet "BlogCategories" at row "2"
    And the guest opens the NoBroker Blog page
    When I select the blog category from column "categorySlug"
    Then I verify the blog heading from column "expectedHeading"
