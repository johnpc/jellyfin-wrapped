@navigation
Feature: Side navigation
  The menu lists the story pages in story order and marks where I am.

  Background:
    Given I am signed in as "john"
    And I open the "/movies" page

  Scenario: The menu opens, lists the story in order and closes
    When I open the side navigation
    Then the side navigation lists the story pages in order
    And the side navigation marks "Movies" as current
    When I choose "Music" in the side navigation
    Then I am on the "/audio" page
    And the side navigation is closed

  Scenario: The menu is hidden on the splash and sign-in pages
    When I open the "/configure" page
    Then there is no menu button

  @phone
  Scenario: The menu button never covers page text
    Then the menu button covers no text on any story page

  Scenario: The open menu's title is not under the menu button
    When I open the side navigation
    Then the menu button covers nothing in the open menu

  Scenario: Escape closes the menu
    When I open the side navigation
    And I press "Escape"
    Then the side navigation is closed
    And the menu button has the focus
