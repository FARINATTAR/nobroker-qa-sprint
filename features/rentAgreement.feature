@TS_RentAgreement_01
Feature: Functional Testing - NoBroker Rent Agreement

  @TC_RA_01 @Positive @Static
  Scenario: TC_RA_01 Functional Testing - Check Pune stamp duty, registration fee, and biometric info
    Given I open the Pune Rent Agreement page
    When I read the Pune Rent Agreement page details
    Then Pune stamp duty, registration fee, and biometric details should be visible

  @TC_RA_02 @Positive @Dynamic @Parameterized
  Scenario Outline: TC_RA_02 Functional Testing - Select city and check Start Creating Agreement login popup
    Given I open the main Rent Agreement page
    When I pick the city for "<datasetId>" from the popup
    Then the URL should change to the selected city "<datasetId>"
    When I click Start Creating Agreement for "<datasetId>"
    Then the mobile login popup should open

    Examples:
      | datasetId   |
      | DD_RA_02_01 |
      | DD_RA_02_02 |

  @TC_RA_03 @Positive @DataDriven @Parameterized
  Scenario Outline: TC_RA_03 Functional Testing - Check Rent Agreement cost calculator total
    Given I open the Rent Agreement calculator page for "<datasetId>"
    When I fill rent, deposit, and duration for "<datasetId>"
    Then total amount should update and Create Agreement button should enable for "<datasetId>"

    Examples:
      | datasetId   |
      | DD_RA_03_01 |
      | DD_RA_03_02 |

  @TC_RA_04 @Negative @DataDriven
  Scenario Outline: TC_RA_04 Functional Testing - Check Rent Agreement cost calculator with invalid values
    Given I open the Rent Agreement calculator page for "<datasetId>"
    When I try invalid calculator input for "<datasetId>"
    But invalid input should stay blocked or button should stay disabled for "<datasetId>"

    Examples:
      | datasetId   |
      | DD_RA_04_01 |
      | DD_RA_04_02 |

  @TC_RA_05 @Negative @DataDriven @Parameterized
  Scenario Outline: TC_RA_05 Functional Testing - Check FAQ expand and city specific content
    Given I open the Rent Agreement page for "<datasetId>"
    When I click to open the FAQ questions
    Then FAQ answers should expand on click
    But FAQ answers should belong to "<datasetId>" city and not another city

    Examples:
      | datasetId   |
      | DD_RA_05_01 |
      | DD_RA_05_02 |
