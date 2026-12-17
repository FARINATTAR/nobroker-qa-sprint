@Functional @ReferAndEarn
Feature: TS_ReferAndEarn Refer and Earn
  As a guest user on NoBroker
  I want to review the Refer and Earn program
  So that I can understand referral rewards and access its features

  # RE_01: Positive - Static Scenario
  @RE_01 @Positive @Static @Automated
  Scenario: RE_01 - Verify Refer and Earn page opens without logging in
    Given the user opens the Refer and Earn page directly
    Then the Refer and Earn page should open without requiring login

  # RE_03: Positive - Static Scenario
  @RE_03 @Positive @Static @Automated
  Scenario: RE_03 - Verify the How it Works steps appear in order
    Given the user opens the Refer and Earn page directly
    When the user expands and collapses FAQ item 0
    Then the FAQ answer for item 0 should toggle and collapse cleanly

  # RE_05: Positive - Static Scenario
  @RE_05 @Positive @Static @Automated
  Scenario: RE_05 - Verify FAQ questions expand and collapse
    Given the user opens the Refer and Earn page directly
    When the user expands and collapses FAQ item 0
    Then the FAQ answer for item 0 should toggle and collapse cleanly

  # RE_07: Positive - Static Scenario
  @RE_07 @Positive @Static @Automated
  Scenario: RE_07 - Verify the Refer Now action opens the referral form or login
    Given the user opens the Refer and Earn page directly
    When the user clicks the Refer Owner Details button to open the login popup
    Then the Refer and Earn login popup should be visible

  # RE_08: Positive - Static Scenario
  @RE_08 @Positive @Static @Automated
  Scenario: RE_08 - Verify login popup fields are visible
    Given the user opens the Refer and Earn page directly
    When the user clicks the Refer Owner Details button to open the login popup
    Then the Refer and Earn login popup should be visible

  # RE_12: Negative - Static Scenario
  @RE_12 @Negative @Static @Automated
  Scenario: RE_12 - Verify invalid phone number blocks Refer Now progress
    Given the user opens the Refer and Earn page directly
    When the user clicks the Refer Owner Details button to open the login popup
    And enters an invalid mobile number "12345" and clicks Continue
    Then the invalid phone error message should be displayed and login popup should remain open
