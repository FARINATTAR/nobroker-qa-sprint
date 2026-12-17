Feature: NoBroker for NRIs
  As an NRI customer
  I want to enter and validate enquiry details
  So that I can explore NoBroker's NRI services

  Background:
    Given I open the NoBroker NRI services page

  @nri @static
  Scenario: Static enquiry details can be entered
    When I enter static NRI enquiry details
    Then the NRI enquiry form should contain those details

  @nri @data-driven
  Scenario: NRI enquiry details are entered from Excel and JSON
    When I enter NRI enquiry details from Excel file "data/nriTestData.xlsx" sheet "NRI" and JSON file "data/nriTestData.json" for "NRI_DD_01"
    Then the NRI enquiry form should contain those details

  @nri @parameterized @scenario-outline
  Scenario Outline: Parameterized enquiry details can be entered
    When I enter NRI enquiry details "<name>", "<phone>", "<email>", "<service>"
    Then the NRI enquiry form should contain those details

    Examples:
      | name       | phone      | email                  | service                   |
      | Asha Patel | 2025550144 | asha.patel@example.com | To RENT Out your property |
      | Rohan Nair | 2025550188 | rohan.nair@example.com | To BUY a property         |

  @nri @datatable
  Scenario: NRI enquiry details can be entered using a DataTable
    When I enter NRI enquiry details from DataTable:
      | name        | phone      | email                   | service                   |
      | Kavya Menon | 2025550155 | kavya.menon@example.com | To RENT Out your property |
    Then the NRI enquiry form should contain those details

  @nri @dynamic
  Scenario: Dynamically generated enquiry details can be entered
    When I enter dynamically generated NRI enquiry details
    Then the NRI enquiry form should contain those details

  @nri @negative
  Scenario: The enquiry form rejects empty mandatory fields
    When I submit the enquiry form with all fields empty
    Then the form should remain on the page and show required-field validation
