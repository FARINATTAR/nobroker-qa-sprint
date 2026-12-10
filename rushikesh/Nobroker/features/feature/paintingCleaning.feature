Feature: NoBroker Painting & Cleaning Automation (Humanized BDD)

  # PC_01 - Static Scenario
  Scenario: functional_tc_01 - Verify Painting & Cleaning page opens without logging in
    Given the user visits the NoBroker home page
    When the user opens the Painting & Cleaning service from the home page
    Then the Painting & Cleaning page should open without requiring login

  # PC_02 - Parameterized Scenario Outline
  Scenario Outline: functional_tc_02 - Verify selecting different cities on Painting & Cleaning page
    Given the user opens the Painting & Cleaning landing page directly
    When the user chooses "<cityName>" from the city selection modal
    Then the Painting & Cleaning page should update to city "<citySlug>" and display "<cityName>"

    Examples:
      | cityName  | citySlug  |
      | Pune      | pune      |
      | Mumbai    | mumbai    |
      | Bangalore | bangalore |

  # PC_03 - Positive Scenario
  @geolocation
  Scenario: functional_tc_03 - Verify adding a cleaning package to cart without login
    Given the user opens Bathroom Cleaning services in "pune" without logging in
    When the user adds the first cleaning package option without login
    Then the cleaning package cart flow should open without prior login

  # PC_04 - Negative Scenario
  @geolocation
  Scenario: functional_tc_04 - Verify booking cannot be confirmed without logging in
    Given the user opens Bathroom Cleaning services in "pune" without logging in
    When the user adds the first cleaning package option without login
    Then the cleaning package cart flow should open without prior login
    But confirming the booking without login should be blocked by the mobile login prompt

  # PC_05 - BDD Scenario
  @geolocation
  Scenario: functional_tc_05 - Verify service details, inclusions and FAQs are visible
    Given the user opens Bathroom Cleaning services in "pune" without logging in
    When the user clicks View details on a cleaning package
    Then service details, inclusions, warranty, and FAQs should be visible
