Feature: NoBroker buyer plans
  As a property buyer
  I want to compare buyer plans
  So that I can choose the right property-search assistance

  Background:
    Given I open the Buyer Plans page

  @parameterized @buyerPlans @BP_05
  Scenario Outline: BP_05 - Verify buyer plan contact limits and benefits
    When I view the "<planName>" buyer plan
    Then the buyer plan shows "<contactLimit>" seller contacts
    And the buyer plan shows the benefit "<benefit>"

    Examples:
      | planName                       | contactLimit | benefit                                      |
      | Power Plan                     | upto 25      | Loan Assistance                              |
      | Property Expert Plan           | upto 50      | FREE Loan Assistance                         |

  @negative @buyerPlans @BP_05
  Scenario: BP_05 - Reject an incorrect contact limit for the Power Plan
    When I view the "Power Plan" buyer plan
    But the Power Plan does not show "upto 50" seller contacts

  @positive @buyerPlans @BP_03
  Scenario: BP_03 - Expand a Buyer Plans FAQ
    When I open the Buyer Plans FAQ "How does Property Expert/ Power Plan compare?"
    Then the corresponding Buyer Plans FAQ answer is visible

  @ddt @json @excel @buyerPlans @BP_05
  Scenario: BP_05 - Validate Buyer Plans data from JSON and Excel
    Then buyer plan prices and contact limits match JSON and Excel test data
