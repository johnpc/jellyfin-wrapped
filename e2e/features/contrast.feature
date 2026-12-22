@contrast
Feature: High contrast
  A setting for the strongest text contrast: darker pages and solid share images.

  Background:
    Given I am signed in as "john"

  Scenario: High contrast darkens a bright page until its white text reads at 7:1
    When I open the "/shows" page
    And I turn on high contrast
    Then white text on the page's background has a contrast of at least 7

  Scenario: In high contrast every paragraph reads at 7:1, subtitles and the timeframe too
    When I open the "/shows" page
    And I turn on high contrast
    Then every paragraph on the page has a contrast of at least 7

  Scenario Outline: In high contrast the text on cards reads at 7:1, not dark on dark or white on light
    When I open the "<page>" page
    And I turn on high contrast
    Then all text on the page has a contrast of at least 7

    Examples:
      | page                  |
      | /show-of-the-month    |
      | /unfinished-shows     |
      | /critically-acclaimed |
      | /tv                   |
      | /summary              |

  Scenario: The choice is kept when the page is reloaded
    When I open the "/shows" page
    And I turn on high contrast
    And I reload the page
    Then high contrast is on in the menu

  Scenario: Without a choice, high contrast follows the system's "more contrast" setting
    Given the system asks for more contrast
    When I open the "/shows" page
    Then high contrast is on in the menu
    And white text on the page's background has a contrast of at least 7

  Scenario: A share image is a solid dark card in high contrast
    When I open the "/new-this-year" page
    And I turn on high contrast
    And I tap the Share button
    Then the share image is a solid card with white text at a contrast of at least 7
