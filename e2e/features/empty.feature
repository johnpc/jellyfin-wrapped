@empty
Feature: A user with no history
  Every page shows a calm empty state instead of an error.

  Scenario: Casey sees empty states everywhere
    Given I open the sign-in page
    When I sign in as "casey" with password "wrapped"
    Then I see the loading screen finish
    And I am on the "/TopTen" page
    And the page heading contains "Nothing Watched Yet"
    When I open the "/movies" page
    Then the page heading contains "No Movies Watched"
    When I open the "/audio" page
    Then the page heading contains "No Audio Listening History"
    When I open the "/device-stats" page
    Then the page heading contains "No Device Stats"
    And no page error was logged
