@TS_RentAgreement_01
Feature: Functional Testing - NoBroker Rent Agreement

  @TC_RA_05 @Positive
  Scenario: TC_RA_05 Functional Testing - Verify Pune rent agreement stamp duty and biometric info
    Given I open the Pune Rent Agreement page
    When I review the stamp duty, registration fee, and biometric details
    Then the page should show the expected Pune legal and biometric details

  @TC_RA_02 @Positive
  Scenario Outline: TC_RA_02 Functional Testing - Verify city selection and Create Agreement login gate
    Given I open the main Rent Agreement page
    When I select the city for "<datasetId>" from the city popup
    Then the page should navigate to the city URL for "<datasetId>"
    When I click the Create Agreement button for "<datasetId>"
    Then the mobile login popup should appear

    Examples:
      | datasetId   |
      | DD_RA_02_01 |
      | DD_RA_02_02 |

  @TC_RA_09 @Negative
  Scenario Outline: TC_RA_09 Functional Testing - Verify FAQ accordion and city localization
    Given I open the Rent Agreement city page for "<datasetId>"
    When I expand the FAQ items on the page
    Then the FAQ accordion should expand smoothly
    But the FAQ content should match the city for "<datasetId>" and not show another city

    Examples:
      | datasetId   |
      | DD_RA_09_01 |
      | DD_RA_09_02 |
