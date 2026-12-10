Feature: NoBroker tenant plans
  As a tenant
  I want to compare tenant plans
  So that I can choose the best plan for my house search

  Background:
    Given I open the tenant plans page

  @positive @tenantPlans
  Scenario: Verify tenant plans page displays all plans
    Then the Freedom, Relax, and MoneyBack plans are visible

  @parameterized @tenantPlans
  Scenario Outline: Verify plan details and contact limits
    When I view the "<planName>" plan
    Then the plan shows "<contactLimit>" owner contacts
    And the plan shows the benefit "<benefit>"

    Examples:
      | planName       | contactLimit | benefit                                                  |
      | Freedom Plan   | upto 25      | Get genuine house owner contacts matching your requirements |
      | Relax Plan     | upto 50      | Get Relationship Manager to help you SAVE time and money |
      | MoneyBack Plan | upto 50      | Get Guaranteed home or 100% Refund                       |

  @negative @tenantPlans
  Scenario: Require login before subscribing to a plan
    When I subscribe to the "Freedom Plan"
    Then the login or sign-up dialog is visible

  @positive @tenantPlans
  Scenario: Expand a tenant plan FAQ
    When I open the FAQ "How does Assure / Relax / Freedom Plan compares?"
    Then the corresponding FAQ answer is visible

  @ddt @json @excel @tenantPlans
  Scenario: Validate tenant plan data from JSON and Excel
    Then plan prices and contact limits match JSON and Excel test data
