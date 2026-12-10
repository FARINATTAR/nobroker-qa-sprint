Feature: NoBroker Property Search Automation

  Background:
    Given the user opens the NoBroker home page

  # 1. Static Scenario (TC_01)
  Scenario: functional_tc_01 - Search Buy properties in Pune near Deccan Corner
    When the user selects the "Buy" property category
    And the user selects city "Pune"
    And the user enters and selects landmark "deccan corner"
    And the user clicks the Search button
    Then search results matching "/property/sale/pune" should be displayed

  # 2. Parameterized Scenario Outline (TC_01, TC_02, TC_03)
  Scenario Outline: functional_tc_02 - Search properties across categories in Pune near Deccan Corner
    When the user selects the "<category>" property category
    And the user selects city "<city>"
    And the user enters and selects landmark "<landmark>"
    And the user clicks the Search button
    Then search results matching "<expectedUrlPart>" should be displayed

    Examples:
      | category   | city | landmark      | expectedUrlPart           |
      | Buy        | Pune | deccan corner | /property/sale/pune       |
      | Rent       | Pune | deccan corner | /property/rent/pune       |
      | Commercial | Pune | deccan corner | /property/commercial/rent |

  # 3. Positive Scenario (TC_06, TC_08, TC_09)
  Scenario: functional_tc_03 - Search 1 BHK Buy properties with Semi Furnishing and 2 Wheeler Parking filters
    When the user selects the "Buy" property category
    And the user selects city "Pune"
    And the user enters and selects landmark "deccan corner"
    And the user selects BHK type "1 BHK"
    And the user clicks the Search button
    Then search results matching "/property/sale/pune" should be displayed
    When the user applies the "Semi" furnishing filter
    And the user applies the "2 Wheeler" parking filter
    Then filtered property listings should remain displayed

  # 4. Negative Scenario (TC_04)
  Scenario: functional_tc_04 - Delete selected landmark and verify search remains on home page
    When the user selects the "Buy" property category
    And the user selects city "Pune"
    And the user enters and selects landmark "deccan corner"
    When the user deletes the selected landmark "Deccan Corner" 
    And the user clicks the Search button
    Then the user should remain on the NoBroker home page

  # 5. Sort By Scenario (TC_10)
  Scenario: functional_tc_05 - Sort Buy property results by Newest First
    When the user selects the "Buy" property category
    And the user selects city "Pune"
    And the user enters and selects landmark "deccan corner"
    And the user clicks the Search button
    Then search results matching "/property/sale/pune" should be displayed
    When the user sorts results by "Posted On (Newest First)"
    Then the sort dropdown should display "Posted On (Newest First)"
    And filtered property listings should remain displayed

