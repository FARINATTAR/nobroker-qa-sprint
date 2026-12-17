Feature: NoBroker property search
  As a property seeker
  I want to search properties by transaction and locality
  So that I can find relevant rental or purchase listings

  Background:
    Given I open the property search page

  @positive @propertySearch @PS_01
  Scenario: PS_01 - Verify property search controls are displayed
    Then the city, locality, BHK, and Search controls are visible

  @parameterized @propertySearch @PS_08
  Scenario Outline: PS_08 - Verify Rent and Buy transaction tabs
    When I select the "<transactionType>" transaction
    Then the "<transactionType>" tab is selected

    Examples:
      | transactionType |
      | Rent            |
      | Buy             |

  @negative @propertySearch @PS_02
  Scenario: PS_02 - Require a locality before searching
    When I search without entering a locality
    But a locality validation message is displayed

  @positive @propertySearch @PS_01
  Scenario: PS_01 - Verify locality suggestions are shown
    When I enter "Kammanahalli" in the locality search
    Then locality suggestions are displayed

  @ddt @json @excel @propertySearch @PS_01 @PS_08
  Scenario: PS_01/PS_08 - Validate property search data from JSON and Excel
    Then search values and transaction types match JSON and Excel test data
