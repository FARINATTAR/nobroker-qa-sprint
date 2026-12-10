Feature: NoBroker Packers & Movers
  As a guest user
  I want to enter shifting details
  So that I can check prices without logging in first

  Scenario: TC_01 - Open Packers and Movers from the home page without logging in
    Given the user opens the NoBroker home page as a guest
    When the user navigates to Packers and Movers from the menu
    Then the Packers and Movers page and shifting form should be visible

  Scenario: TC_02 - Submit valid Within City shifting locations
    Given the user opens the Packers and Movers page directly
    When the user selects Within City shifting in "Bangalore" from "Koramangala" to "Whitefield"
    And the user checks shifting prices
    Then the next booking step should be displayed

  Scenario Outline: TC_03 - Submit Between Cities shifting details
    Given the user opens the Packers and Movers page directly
    When the user selects Between Cities shifting from "<fromCity>" to "<toCity>"
    And the user selects a shifting date if one is available
    And the user checks shifting prices
    Then the next booking step should be displayed

    Examples:
      | fromCity  | toCity    |
      | Pune      | Mumbai    |
      | Bangalore | Chennai   |
      | Hyderabad | Pune      |

  Scenario: TC_04 - Show validation when pickup and drop locations are empty
    Given the user opens the Packers and Movers page directly
    When the user selects Within City shifting in "Bangalore"
    And the user checks shifting prices
    Then validation errors for pickup and drop locations should be displayed

  Scenario: TC_05 - Guest user proceeds to the next booking step
    Given the user opens the NoBroker home page as a guest
    And the user navigates to Packers and Movers from the menu
    When the user selects Within City shifting in "Bangalore" from "Koramangala" to "Whitefield"
    And the user checks shifting prices
    Then the next booking step should be displayed
