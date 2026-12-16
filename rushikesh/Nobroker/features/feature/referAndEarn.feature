@Functional @ReferAndEarn
Feature: TS_ReferAndEarn Refer and Earn
  As a guest user on NoBroker
  I want to review the Refer and Earn program
  So that I can understand referral rewards and access its features

  # RE_01: Positive - Static Scenario
  @RE_01 @Positive @Static @Automated
  Scenario: RE_01 - Verify Refer and Earn page opens without logging in
    Given test case "RE_01" starts for "Refer and Earn"
    When the user executes the documented actions for "RE_01"
    Then the expected result "The Refer and Earn page opens and displays program details to guests." for "RE_01" should be verified

  # RE_03: Positive - Static Scenario
  @RE_03 @Positive @Static @Automated
  Scenario: RE_03 - Verify the How it Works steps appear in order
    Given test case "RE_03" starts for "Refer and Earn"
    When the user executes the documented actions for "RE_03"
    Then the expected result "All How it Works steps are displayed clearly in the right order." for "RE_03" should be verified

  # RE_05: Positive - Static Scenario
  @RE_05 @Positive @Static @Automated
  Scenario: RE_05 - Verify FAQ questions expand and collapse
    Given test case "RE_05" starts for "Refer and Earn"
    When the user executes the documented actions for "RE_05"
    Then the expected result "FAQ answers expand and close smoothly." for "RE_05" should be verified

  # RE_07: Positive - Static Scenario
  @RE_07 @Positive @Static @Automated
  Scenario: RE_07 - Verify the Refer Now action opens the referral form or login
    Given test case "RE_07" starts for "Refer and Earn"
    When the user executes the documented actions for "RE_07"
    Then the expected result "The referral form or login modal opens cleanly." for "RE_07" should be verified

  # RE_08: Positive - Static Scenario
  @RE_08 @Positive @Static @Automated
  Scenario: RE_08 - Verify login popup fields are visible
    Given test case "RE_08" starts for "Refer and Earn"
    When the user executes the documented actions for "RE_08"
    Then the expected result "Country code, phone input, and Continue button are visible." for "RE_08" should be verified

  # RE_12: Negative - Static Scenario
  @RE_12 @Negative @Static @Automated
  Scenario: RE_12 - Verify invalid phone number blocks Refer Now progress
    Given test case "RE_12" starts for "Refer and Earn"
    When the user executes the documented actions for "RE_12"
    Then the expected result "A valid 10-digit phone error appears and progress is blocked." for "RE_12" should be verified
