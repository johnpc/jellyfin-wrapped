@libraries
Feature: Pages follow the user's libraries
  Someone who can only see some of the server's libraries is not offered pages about the
  rest. Previous and Next, the side navigation and the Top 10 all skip what is not theirs,
  and when the libraries cannot be listed every page is offered.

  Scenario: The side navigation lists only pages for the user's libraries
    Given I open the sign-in page
    When I sign in as "mia" with password "wrapped"
    Then I see the loading screen finish
    And I am on the "/TopTen" page
    When I open the side navigation
    Then the side navigation lists only "Top 10, First Watched, Movies, Music, Favorite Actors, Favorite Directors, Genres, Critically Acclaimed, Oldest Movie, New This Year, Holiday Watching, Minutes Per Day, Device Stats, Activity Calendar, Summary"

  Scenario: Next and Previous skip pages for libraries the user cannot see
    Given I open the sign-in page
    When I sign in as "mia" with password "wrapped"
    Then I see the loading screen finish
    When I open the "/movies" page
    And I click "Next"
    Then I am on the "/audio" page
    When I click "Next"
    Then I am on the "/actors" page
    When I click "Previous"
    And I click "Previous"
    Then I am on the "/movies" page

  Scenario: The Top 10 has one column when only movies were watched
    Given I open the sign-in page
    When I sign in as "mia" with password "wrapped"
    Then I see the loading screen finish
    And the Top 10 lists movies but no shows

  Scenario: Every page is offered when the libraries cannot be listed
    Given the user's libraries cannot be listed
    And I open the sign-in page
    When I sign in as "mia" with password "wrapped"
    Then I see the loading screen finish
    When I open the side navigation
    Then the side navigation lists the story pages in order
