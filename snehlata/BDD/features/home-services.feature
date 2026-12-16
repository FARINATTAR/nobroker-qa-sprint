Feature: NoBroker home services
  As a customer
  I want to browse and book home services
  So that I can choose a reliable service at the right price

  Background:
    Given I open the Home Services page

  @positive @homeServices @HS_01
  Scenario: HS_01 - Verify key Home Services categories are displayed
    Then the Home Cleaning, Packers & Movers, and Painting categories are visible

  @parameterized @homeServices @HS_02
  Scenario Outline: HS_02 - Verify a service category and its offer
    When I view the "<serviceName>" service
    Then the service displays "<offerText>"

    Examples:
      | serviceName      | offerText |
      | Home Cleaning    | 60% Off   |
      | Painting         | 15% Off   |

  @negative @homeServices @HS_06
  Scenario: HS_06 - Reject an invalid mobile number during login
    When I open login and enter an invalid mobile number
    But a valid phone number error is displayed

  @positive @homeServices @HS_08
  Scenario: HS_08 - Expand a Home Services FAQ
    When I open the Home Services FAQ "How to book a service on NoBroker?"
    Then the Home Services FAQ answer is visible

  @ddt @json @excel @homeServices @HS_01 @HS_02
  Scenario: HS_01/HS_02 - Validate Home Services categories from JSON and Excel
    Then category names and offers match JSON and Excel test data
