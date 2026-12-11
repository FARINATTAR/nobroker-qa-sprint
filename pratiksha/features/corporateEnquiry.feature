@TS_Corporate_03
Feature: Functional Testing - Corporate Solutions and Corporate Offers

  @TC_CE_01 @Positive
  Scenario: TC_CE_01 Functional Testing - Verify Corporate Solutions page and enquiry form
    Given I open the Corporate Solutions page
    When I check the corporate offerings
    And I scroll to the enquiry form
    Then all expected form fields and the submit button should be visible

  @TC_CE_02 @Positive
  Scenario Outline: TC_CE_02 Functional Testing - Verify City dropdown and selection
    Given I am on the Corporate Enquiry form
    When I click the City dropdown
    Then the City dropdown should list all supported cities for "<caseId>"
    When I select the city for "<caseId>" from the City dropdown
    Then the city for "<caseId>" should be selected

    Examples:
      | caseId   |
      | TC_CE_02 |

  @TC_CE_03 @Negative
  Scenario: TC_CE_03 Functional Testing - Verify blank form submission validation
    Given I am on the Corporate Enquiry form
    When I leave all form fields blank
    And I click the submit button
    But form submission should be blocked
    And the required name field should be focused with a validation border

  # @TC_CE_04 @Negative
  # Scenario Outline: TC_CE_04 Functional Testing - Verify mobile number validation
  #   Given I am on the Corporate Enquiry form
  #   When I fill the enquiry form using test data "<caseId>"
  #   And I click the submit button
  #   But form submission should be blocked with a validation border(error message) for "<caseId>"
  #
  #   Examples:
  #     | caseId   |
  #     | TC_CE_04 |

  @TC_CE_05 @Negative
  Scenario Outline: TC_CE_05 Functional Testing - Verify phone field blocks alphabets
    Given I am on the Corporate Enquiry form
    When I type the phone test input for "<caseId>"
    But the Phone number field should stay empty

    Examples:
      | caseId   |
      | TC_CE_05 |

  @TC_CE_06 @Negative
  Scenario Outline: TC_CE_06 Functional Testing - Verify official email format validation
    Given I am on the Corporate Enquiry form
    When I fill the enquiry form using test data "<caseId>"
    And I click the submit button
    But form submission should be blocked
    And the target field for "<caseId>" should be focused with a validation border

    Examples:
      | caseId   |
      | TC_CE_06 |

  # @TC_CE_07 @Negative
  # Scenario Outline: TC_CE_07 Functional Testing - Verify employee count rejects zero and negative values
  #   Given I am on the Corporate Enquiry form
  #   When I fill the enquiry form using test data "<caseId>"
  #   And I click the submit button
  #   But form submission should be blocked with a validation border for "<caseId>"
  #
  #   Examples:
  #     | caseId        |
  #     | TC_CE_07_ZERO |
  #     | TC_CE_07_NEG  |

  @TC_CE_08 @Positive
  Scenario Outline: TC_CE_08 Functional Testing - Verify long company name layout
    Given I am on the Corporate Enquiry form
    When I enter the long company name for "<caseId>"
    Then the Company name field should accept the full value for "<caseId>" without breaking layout

    Examples:
      | caseId   |
      | TC_CE_08 |

  @TC_CE_09 @Positive
  Scenario: TC_CE_09 Functional Testing - Verify How it works steps on Corporate Offers page
    Given I open the Corporate Offers page
    When I check the How it works section
    Then all expected onboarding steps should appear in order

  @TC_CE_10 @Positive
  Scenario: TC_CE_10 Functional Testing - Verify corporate contact email and benefits
    Given I open the Corporate Offers page
    When I scroll through the Corporate Offers page
    Then the expected corporate email link should be visible
    And the expected discount and VIP benefits should be visible
