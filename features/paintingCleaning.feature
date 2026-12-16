@Functional @PaintingCleaning
Feature: TS_PaintingCleaning Painting and Cleaning Services
  As a guest user on NoBroker
  I want to explore Painting and Cleaning services
  So that I can view and book services without logging in

  # PC_01: Positive - Static Scenario
  @PC_01 @Positive @Static @Automated
  Scenario: PC_01 - Verify Painting and Cleaning page opens without logging in
    Given test case "PC_01" starts for "Painting & Cleaning"
    When the user executes the documented actions for "PC_01"
    Then the expected result "The Painting & Cleaning page opens cleanly and shows services without asking the user to log in." for "PC_01" should be verified

  # PC_02: Positive - Parametrized Scenario
  @PC_02 @Positive @Parametrized @Automated
  Scenario: PC_02 - Verify selecting a city on the Painting and Cleaning page
    Given test case "PC_02" starts for "Painting & Cleaning"
    When the user executes the documented actions for "PC_02"
    Then the expected result "Services and starting prices update according to the selected city from the test data." for "PC_02" should be verified

  # PC_09: Positive - Static Scenario
  @PC_09 @Positive @Static @Automated @geolocation
  Scenario: PC_09 - Verify service details, inclusions, and FAQs
    Given test case "PC_09" starts for "Painting & Cleaning"
    When the user executes the documented actions for "PC_09"
    Then the expected result "Service inclusions, exclusions, and FAQ answers open and read clearly." for "PC_09" should be verified

  # PC_12: Negative - Static Scenario
  @PC_12 @Negative @Static @Automated @geolocation
  Scenario: PC_12 - Verify booking cannot be confirmed without logging in
    Given test case "PC_12" starts for "Painting & Cleaning"
    When the user executes the documented actions for "PC_12"
    Then the expected result "The website blocks anonymous booking and opens a login box." for "PC_12" should be verified

  # PC_13: Positive - Excel data-driven scenario
  @PC_13 @Positive @DataDriven @Excel @Automated
  Scenario: PC_13 - Validate city selection using Excel data
    Given I read test data from sheet "PaintingCleaningCities" at row "2"
    And the user opens the Painting & Cleaning landing page directly
    When I select the Painting & Cleaning city from column "cityName"
    Then I verify the selected city from columns "citySlug" and "cityName"
