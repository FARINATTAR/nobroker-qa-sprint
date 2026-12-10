Feature: NoBroker Blog guest access
  As a guest user
  I want to browse NoBroker Blog content
  So that I can read articles without logging in

  # TC_01 - Static
  Scenario: TC_01 - Open the Blog page without login
    Given a guest visits the NoBroker home page
    When the guest opens the NoBroker Blog page
    Then the Blog page should be displayed without a login popup

  # TC_02 - Parameterized
  Scenario Outline: TC_02 - Open a blog category and view relevant articles
    Given the guest opens the NoBroker Blog page
    When the guest selects the "<category>" category with heading "<heading>"
    Then the category heading "<heading>" and relevant articles should be displayed

    Examples:
      | category       | heading                          |
      | Interior Design | Commercial Interior Design Ideas |
      | Real Estate     | Real Estate Legal Guide & Laws   |

  # TC_03 - Positive
  Scenario: TC_03 - Open and read a blog article without login
    Given the guest opens the NoBroker Blog page
    When the guest opens the first visible blog article
    Then the article headline, readable text, and images should be displayed without a login popup

  # TC_04 - Negative
  Scenario: TC_04 - Search for invalid text without crashing the Blog page
    Given the guest opens the NoBroker Blog page
    When the guest searches for invalid text "xqz987@#$%"
    Then no matching search results should be displayed and the Blog page should remain usable

  # TC_05 - BDD
  Scenario: TC_05 - Clicking the blog logo returns to the Blog homepage
    Given the guest opens the NoBroker Blog page
    When the guest clicks the NoBroker Blog logo
    Then the Blog homepage should be displayed
