@TS_Commercial_05
Feature: Functional Testing - NoBroker Commercial Plans

  @TC_CP_01 @Positive @Static
  Scenario: TC_CP_01 Functional Testing - Check Commercial Tenant Plans cards and prices
    Given I open the Commercial Tenant Plans page
    When I check the Tenant plan cards on the page
    Then all 3 Tenant plans, GST text, MOST POPULAR badge, and Subscribe buttons should be visible

  @TC_CP_02 @Positive @Dynamic @DataDriven @Parameterized
  Scenario Outline: TC_CP_02 Functional Testing - Check Tenant plan benefits update on card click
    Given I open the Commercial Plans page for "<datasetId>"
    When I click the Commercial plan card for "<datasetId>"
    Then the Tenant benefits section should update for "<datasetId>"

    Examples:
      | datasetId   |
      | DD_CP_02_01 |
      | DD_CP_02_02 |
      | DD_CP_02_03 |

  @TC_CP_03 @Positive @Dynamic @DataDriven @Parameterized
  Scenario Outline: TC_CP_03 Functional Testing - Check Owner plan validity and feature checklist update
    Given I open the Commercial Plans page for "<datasetId>"
    When I click the Commercial plan card for "<datasetId>"
    Then the Owner plan validity and checklist should update for "<datasetId>"

    Examples:
      | datasetId   |
      | DD_CP_03_01 |
      | DD_CP_03_02 |
      | DD_CP_03_03 |
      | DD_CP_03_04 |

  @TC_CP_04 @Negative @Dynamic
  Scenario: TC_CP_04 Functional Testing - Check Subscribe button asks logged out user to login
    Given I open the Commercial Tenant Plans page as a logged out user
    When I click Subscribe on the Relax plan card
    But the page should open the Login or Sign up popup asking for phone number

  @TC_CP_05 @Negative @Dynamic @Parameterized @DataDriven
  Scenario Outline: TC_CP_05 Functional Testing - Check invalid phone number error in Login popup
    Given I open the Commercial login popup from "<datasetId>"
    When I enter invalid phone number "<datasetId>" and click Continue
    But it should stop and show the phone error message for "<datasetId>"

    Examples:
      | datasetId   |
      | DD_CP_05_01 |
      | DD_CP_05_02 |
      | DD_CP_05_03 |
