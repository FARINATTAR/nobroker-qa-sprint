@click-earn
Feature: NoBroker Click and Earn
  As a NoBroker user
  I want to learn about Click and Earn and submit a referral
  So that eligible property listings can earn rewards

  @TS3_01 @data-driven @excel-data
  Scenario: Referral form inputs are supplied from Excel data
    Given I open the Click and Earn photo form
    When I enter referral data from Excel for "TS3_01"
    Then the form should show the city and photo from the data file

  @TS3_02 @data-driven @excel-data
  Scenario: A second referral form input is supplied from Excel data
    Given I open the Click and Earn photo form
    When I enter referral data from Excel for "TS3_02"
    Then the form should show the city and photo from the data file

  @TS3_03 @data-driven @json-data
  Scenario: Referral form inputs are supplied from JSON data
    Given I open the Click and Earn photo form
    When I enter referral data from JSON for "TS3_03"
    Then the form should show the city and photo from the data file

  @TS3_04 @dynamic
  Scenario: Upload Photo opens the referral form
    Given I open the Click and Earn photo form
    Then the upload dialog should display the city picker and photo option

  @TS3_05 @negative
  Scenario: A photo is required before referral submission
    Given I open the Click and Earn photo form
    When I select a city without attaching a photo
    And I try to submit the incomplete referral
    Then the photo-required validation should be shown
    But the referral should not be submitted
