@contact-us
Feature: NoBroker Contact Us
  As a NoBroker visitor
  I want to view official support channels and navigation tabs on Contact Us
  So that I can reach customer support reliably across devices

  @static
  Scenario: Official support email and phone channels are displayed
    Given I open the NoBroker Contact Us page
    Then the Contact Us page should show the official support channels

  @data-driven
  Scenario: Support channels and social links match Excel and JSON data
    Given I open the NoBroker Contact Us page
    When I verify Contact Us details from Excel file "data/contactUsTestData.xlsx" sheet "ContactUs" and JSON file "data/contactUsTestData.json" for "CU_DD_01"
    Then the Contact Us channels, social links, and tab navigation should match the data files

  @parameterized @scenario-outline
  Scenario Outline: Sidebar navigation switches between support tabs
    Given I open the NoBroker Contact Us page
    When I switch the About sidebar tab to "<tab>" expecting "<heading>"
    And I switch the About sidebar tab to "Contact Us" expecting "Contact Us"
    Then the Contact Us page should show the official support channels

    Examples:
      | tab  | heading                   |
      | FAQ  | Frequenty Asked Questions |
      | Team | NoBroker Team             |

  @datatable
  Scenario: Support channels and social domains match DataTable expectations
    Given I open the NoBroker Contact Us page
    Then the Contact Us page should display the following support channels:
      | supportEmail       | mediaEmail        | supportPhone  |
      | assist@nobroker.in | media@nobroker.in | +919241700000 |
    And the Contact Us page should display visible social links for:
      | domain        |
      | facebook.com  |
      | twitter.com   |
      | instagram.com |
      | linkedin.com  |
      | youtube.com   |

  @dynamic
  Scenario: Contact Us page adapts across mobile, tablet, and desktop viewports
    Given I open the NoBroker Contact Us page
    Then the Contact Us page should render without horizontal overflow across dynamic viewports

  @negative
  Scenario: Invalid Contact Us route returns a not-found page
    When I navigate to the invalid Contact Us path "/contact-us"
    Then the Contact Us page should not load and a 404 status should be returned
