@hidden
Feature: Hiding items
  A hidden item disappears from every page, the page says how many are hidden,
  and "Show all" brings them back. Hidden items survive a reload.

  Background:
    Given I am signed in as "john"
    And I open the "/movies" page

  Scenario: Hide one movie, then show all
    Then the page heading contains "You Watched 14 Movies"
    When I hide the first movie
    Then the page heading contains "You Watched 13 Movies"
    And the page says "1 hidden"
    When I reload the page
    Then the page heading contains "You Watched 13 Movies"
    When I click "Show all"
    Then the page heading contains "You Watched 14 Movies"
    And the page does not say "hidden"
