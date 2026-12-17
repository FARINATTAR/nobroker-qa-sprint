@tuition
Feature: NoBroker Pay Tuition Fees
  As a customer paying school or college fees
  I want to enter my phone number
  So that I can start the tuition payment sign-in flow

  Background:
    Given I open the NoBroker Pay Tuition Fee entry page
    When I select Tuition Fee

  @static
  Scenario: A static tuition phone number is accepted by the sign-in form
    When I enter the static tuition phone number "2025550136"
    Then the tuition phone number should be accepted

  @data-driven
  Scenario: Phone numbers from Excel and JSON are accepted by the sign-in form
    When I enter tuition phone numbers from Excel file "data/tuitionTestData.xlsx" sheet "Tuition" and JSON file "data/tuitionTestData.json" for "TUITION_DD_01"
    Then the phone numbers from both data files should be accepted

  @parameterized @scenario-outline
  Scenario Outline: Parameterized tuition phone numbers are accepted by the sign-in form
    When I enter the tuition phone number "<phone>"
    Then the tuition phone number should be accepted

    Examples:
      | phone      |
      | 2025550144 |
      | 2025550199 |

  @datatable
  Scenario: Tuition phone numbers from DataTable are accepted by the sign-in form
    When I enter tuition phone numbers from DataTable:
      | phone      |
      | 2025550166 |
      | 2025550188 |
    Then all DataTable tuition phone numbers should be accepted

  @dynamic
  Scenario: A dynamically generated tuition phone number is accepted by the sign-in form
    When I enter a dynamically generated tuition phone number
    Then the tuition phone number should be accepted

  @negative
  Scenario: A short phone number cannot request an OTP
    When I enter the short phone number "12345"
    Then Get OTP should remain disabled
