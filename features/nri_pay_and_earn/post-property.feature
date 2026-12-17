@post-property
Feature: NoBroker Post Property
  As a property owner
  I want to enter and validate property listing details
  So that I can start posting my property ad for free

  Background:
    Given I open the NoBroker Post Property page

  @static
  Scenario: Static property owner details can be entered
    When I enter static post property details
    Then the post property form should contain those details

  @data-driven
  Scenario: Post property details are entered from Excel and JSON
    When I enter post property details from Excel file "data/postPropertyTestData.xlsx" sheet "PostProperty" and JSON file "data/postPropertyTestData.json" for "PP_DD_01"
    Then the post property form should contain those details

  @parameterized @scenario-outline
  Scenario Outline: Parameterized property listing details can be entered
    When I enter post property details "<name>", "<email>", "<phone>", "<city>", "<propertyType>", "<adType>"
    Then the post property form should contain those details

    Examples:
      | name       | email                  | phone      | city      | propertyType | adType |
      | Asha Patel | asha.patel@example.com | 9876543210 | Pune      | Residential  | Resale |
      | Vikram Rao | vikram.rao@example.com | 9876543299 | Bangalore | Commercial   | Rent   |

  @datatable
  Scenario: Property listing details can be entered using a DataTable
    When I enter post property details from DataTable:
      | name        | email                   | phone      | city   | propertyType | adType |
      | Karan Joshi | karan.joshi@example.com | 9876543222 | Mumbai | Residential  | Rent   |
    Then the post property form should contain those details

  @dynamic
  Scenario: Dynamically generated owner details can be entered
    When I enter dynamically generated post property details
    Then the post property form should contain those details

  @negative
  Scenario: Post property form rejects blank mandatory fields
    When I submit the post property form with all fields blank
    Then the post property form should remain on the page and show mandatory validation errors
