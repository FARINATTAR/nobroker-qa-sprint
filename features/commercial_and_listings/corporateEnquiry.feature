@TS_Corporate_03
Feature: Functional Testing - Corporate Solutions and Corporate Offers

  @TC_CE_01 @Positive
  Scenario: TC_CE_01 Functional Testing - Check Corporate Solutions page and enquiry form
    Given I open the Corporate Solutions page
    When I check the corporate offerings section
    And I scroll down to the enquiry form
    Then all enquiry form fields and Connect with us button should be visible

  @TC_CE_02 @Positive
  Scenario Outline: TC_CE_02 Functional Testing - Check City dropdown list and selection
    Given I am on the Corporate Enquiry form
    When I open the City dropdown
    Then supported cities should appear for "<caseId>"
    When I pick the city for "<caseId>"
    Then selected city should match "<caseId>"

    Examples:
      | caseId   |
      | TC_CE_02 |

  @TC_CE_03 @Negative
  Scenario: TC_CE_03 Functional Testing - Check blank form validation
    Given I am on the Corporate Enquiry form
    When I keep all fields blank
    And I click Connect with us
    But form should not submit
    And Name field should get focus with red border

  # @TC_CE_04 @Negative
  # Scenario Outline: TC_CE_04 Functional Testing - Check wrong mobile number error
  #   Given I am on the Corporate Enquiry form
  #   When I fill the enquiry form for "<caseId>"
  #   And I click Connect with us
  #   But form should not submit and should show red border for "<caseId>"
  #
  #   Examples:
  #     | caseId   |
  #     | TC_CE_04 |

  @TC_CE_05 @Negative
  Scenario Outline: TC_CE_05 Functional Testing - Check phone field blocks letters
    Given I am on the Corporate Enquiry form
    When I type letters in phone field for "<caseId>"
    But phone field should stay blank

    Examples:
      | caseId   |
      | TC_CE_05 |

  @TC_CE_06 @Negative
  Scenario Outline: TC_CE_06 Functional Testing - Check invalid email validation
    Given I am on the Corporate Enquiry form
    When I fill the enquiry form for "<caseId>"
    And I click Connect with us
    But form should not submit
    And the invalid field for "<caseId>" should get focus with red border

    Examples:
      | caseId   |
      | TC_CE_06 |

  # @TC_CE_07 @Negative
  # Scenario Outline: TC_CE_07 Functional Testing - Check employee count blocks zero and negative numbers
  #   Given I am on the Corporate Enquiry form
  #   When I fill the enquiry form for "<caseId>"
  #   And I click Connect with us
  #   But form should not submit and should show red border for "<caseId>"
  #
  #   Examples:
  #     | caseId        |
  #     | TC_CE_07_ZERO |
  #     | TC_CE_07_NEG  |

  @TC_CE_08 @Positive
  Scenario Outline: TC_CE_08 Functional Testing - Check long company name input layout
    Given I am on the Corporate Enquiry form
    When I enter long company name for "<caseId>"
    Then Company name field should keep full text for "<caseId>" without breaking layout

    Examples:
      | caseId   |
      | TC_CE_08 |

  @TC_CE_09 @Positive
  Scenario: TC_CE_09 Functional Testing - Check How it works steps on Corporate Offers page
    Given I open the Corporate Offers page
    When I check the How it works steps
    Then all onboarding steps should display in order

  @TC_CE_10 @Positive
  Scenario: TC_CE_10 Functional Testing - Check corporate contact email and offers
    Given I open the Corporate Offers page
    When I scroll through Corporate Offers page
    Then corporate contact email link should be visible
    And employee discount and VIP benefits should be visible
