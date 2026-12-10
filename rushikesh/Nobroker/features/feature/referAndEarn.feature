Feature: NoBroker Refer & Earn Automation (Humanized BDD)

  # TC_01 - Static Scenario
  Scenario: functional_tc_01 - Verify Refer and Earn page opens without logging in
    Given a guest user visits the NoBroker home page
    When the user navigates to the Refer and Earn page from home
    Then the Refer and Earn page should open without requiring login

  # TC_02 - Positive Scenario
  Scenario: functional_tc_02 - Verify clicking Refer Now opens the login popup
    Given the user opens the Refer and Earn page directly
    When the user clicks the Refer Owner Details button to open the login popup
    Then the Refer and Earn login popup should be visible

  # TC_03 - Positive Scenario
  Scenario: functional_tc_03 - Verify FAQ questions expand and collapse
    Given the user opens the Refer and Earn page directly
    When the user expands and collapses FAQ item 0 and FAQ item 1
    Then the FAQ answers should toggle between expanded and collapsed states

  # TC_04 - Parameterized + Negative Scenario
  Scenario Outline: functional_tc_04 - Verify invalid mobile numbers are rejected on Refer and Earn login popup
    Given the user opens the Refer and Earn page directly
    When the user clicks the Refer Owner Details button to open the login popup
    But enters an invalid mobile number "<invalidMobile>" and clicks Continue
    Then the invalid phone error message should be displayed and login popup should remain open

    Examples:
      | invalidMobile |
      | 12345         |
      | 0000000000    |
      | abcde         |
      | 98765         |

  # TC_05 - BDD Scenario
  Scenario: functional_tc_05 - Verify guest user can access Refer and Earn using BDD
    Given a guest user visits the NoBroker home page
    When the user navigates to the Refer and Earn page from home
    Then guest user should see Refer and Earn actions and interactive FAQs
