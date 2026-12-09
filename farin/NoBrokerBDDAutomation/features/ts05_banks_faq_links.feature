Feature: TS_HomeLoan_05 Banking Partners, FAQs, and Page Links
  As a user on NoBroker Home Loan
  I want to view more banking partners, expand FAQs, refresh the page, and click the NoBroker logo
  So that all informational sections and navigation links work properly

  Background:
    Given the user opens the NoBroker Home Loan page
    And the user selects city "Mumbai" if the city popup appears

  # TC_01: Positive - Static Scenario (Banking Partners expand/collapse)
  @ts05 @positive @static
  Scenario: Expand and collapse Banking Partners list
    When the user clicks Show more banks button
    Then Show fewer banks button should be visible
    When the user clicks Show fewer banks button
    Then Show more banks button should be visible again

  # TC_02: Positive - Static Scenario (FAQ section)
  @ts05 @positive @static
  Scenario: Verify FAQ section is visible and interactive
    When the user scrolls to the FAQ section
    Then the FAQ section should be visible on the page

  # TC_03: Positive - Static Scenario (Page Refresh & NoBroker Logo Navigation)
  @ts05 @positive @static
  Scenario: Verify page refresh and NoBroker logo navigation to Home Page
    When the user refreshes the Home Loan page
    And the user clicks the NoBroker logo
    Then the user should be navigated to the NoBroker Home Page
