@Functional @PaintingCleaning
Feature: TS_PaintingCleaning Painting and Cleaning Services
  As a guest user on NoBroker
  I want to explore Painting and Cleaning services
  So that I can view and book services without logging in

  # PC_01: Positive - Static Scenario
  @PC_01 @Positive @Static @Automated
  Scenario: PC_01 - Verify Painting and Cleaning page opens without logging in
    Given the user visits the NoBroker home page
    When the user opens the Painting & Cleaning service from the home page
    Then the Painting & Cleaning page should open without requiring login

  # PC_02: Positive - Excel-driven Scenario
  @PC_02 @Positive @DataDriven @Excel @Automated
  Scenario Outline: PC_02 - Verify selecting a city from Excel
    Given the user opens the Painting & Cleaning landing page directly
    When the user chooses city from Excel file "<fileName>", sheet "<sheetName>", and cell "<cellRef>"
    Then the Painting & Cleaning page should update to city from Excel

    Examples:
      | fileName                    | sheetName               | cellRef |
      | paintingCleaningCities.xlsx | PaintingCleaningCities  | A2      |
      | paintingCleaningCities.xlsx | PaintingCleaningCities  | A3      |
      | paintingCleaningCities.xlsx | PaintingCleaningCities  | A4      |

  # PC_09: Positive - Static Scenario
  @PC_09 @Positive @Static @Automated @geolocation
  Scenario: PC_09 - Verify service details, inclusions, and FAQs
    Given the user opens Bathroom Cleaning services in "pune" without logging in
    When the user clicks View details on a cleaning package
    Then service details, inclusions, warranty, and FAQs should be visible

  # PC_12: Negative - Static Scenario
  @PC_12 @Negative @Static @Automated @geolocation
  Scenario: PC_12 - Verify booking cannot be confirmed without logging in
    Given the user opens Bathroom Cleaning services in "pune" without logging in
    When the user adds the first cleaning package option without login
    Then the cleaning package cart flow should open without prior login
    And confirming the booking without login should be blocked by the mobile login prompt
