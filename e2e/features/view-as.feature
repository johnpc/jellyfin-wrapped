@view-as
Feature: An administrator looks at another user's wrapped
  A Jellyfin administrator can see any user's wrapped without knowing their password, and
  can save every user's images in one zip. Nobody else is offered the choice, and the
  server refuses them another user's plays.

  Scenario: An administrator picks a user and sees their wrapped
    Given I am signed in as "john"
    When I open the "/movies" page
    And I open the side navigation
    And I view the wrapped of "mia"
    Then I see the loading screen finish
    And the page says I am viewing "mia"
    When I open the side navigation
    Then the side navigation lists only "Top 10, First Watched, Movies, Music, Favorite Actors, Favorite Directors, Genres, Critically Acclaimed, Oldest Movie, New This Year, Holiday Watching, Minutes Per Day, Device Stats, Activity Calendar, Summary"
    When I open the "/summary" page
    And I download all images
    Then a zip named "wrapped-mia-last-12-months.zip" is downloaded
    And the zip has no image of "shows, oldest-show, tv, music-videos"
    And no page error was logged

  Scenario: Back to my own wrapped
    Given I am signed in as "john"
    When I open the "/movies" page
    And I open the side navigation
    And I view the wrapped of "casey"
    Then I see the loading screen finish
    And the page says I am viewing "casey"
    When I go back to my own wrapped
    Then I see the loading screen finish
    And the page does not say whose wrapped I am viewing
    When I open the side navigation
    Then the side navigation lists the story pages in order

  Scenario: Someone who is not an administrator is not offered the choice
    Given I open the sign-in page
    When I sign in as "casey" with password "wrapped"
    Then I see the loading screen finish
    When I open the side navigation
    Then there is no way to view another user
    And the server refuses me another user's plays

  @timeout:120000
  Scenario: An administrator downloads every user's images in one zip
    Given I am signed in as "john"
    When I open the "/summary" page
    And I download for everyone
    Then a zip named "wrapped-everyone-last-12-months.zip" is downloaded
    And the zip has a folder for each of "casey, empty, john, mia"
    And the folder "casey" holds only "01-new-this-year.png, 02-summary.png"
    And the folder "john" holds an image for every page in the story
    And the folder "mia" has no image of "shows, oldest-show, tv, music-videos"
    And the page does not say whose wrapped I am viewing
    And no page error was logged
