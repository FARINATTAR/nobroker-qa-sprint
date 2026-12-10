Feature: NoBroker home services
  As a customer
  I want to browse and book home services
  So that I can choose a reliable service at the right price

  Background:
    Given I open the Home Services page

  @positive @homeServices
  Scenario: Verify key Home Services categories are displayed
    Then the Home Cleaning, Packers & Movers, and Painting categories are visible

  @parameterized @homeServices
  Scenario Outline: Verify a service category and its offer
    When I view the "<serviceName>" service
    Then the service displays "<offerText>"

    Examples:
      | serviceName      | offerText |
      | Home Cleaning    | 60% Off   |
      | Painting         | 15% Off   |

  @negative @homeServices
  Scenario: Reject an invalid mobile number during login
    When I open login and enter an invalid mobile number
    Then a valid phone number error is displayed

  @positive @homeServices
  Scenario: Expand a Home Services FAQ
    When I open the FAQ "How to book a service on NoBroker?"
    Then the corresponding FAQ answer is visible

  @ddt @json @excel @homeServices
  Scenario: Validate Home Services categories from JSON and Excel
    Then category names and offers match JSON and Excel test data
