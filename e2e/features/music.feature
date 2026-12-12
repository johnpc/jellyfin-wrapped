@music
Feature: Music review
  Tracks without their own artwork show their album's art, and a missing
  release year is left out instead of printed as 0. The most played albums
  come first, counted from the plays of their songs.

  Scenario: Album art and years
    Given I am signed in as "john"
    When I open the "/audio" page
    Then the page heading contains "You Listened to 8 Songs"
    And every image on the page has loaded
    And there are 10 loaded images on the page
    And the page does not show a bare "0" line

  Scenario: Most listened albums
    Given I am signed in as "john"
    When I open the "/audio" page
    Then the page says "Your Top Albums"
    And the top albums are "Low Tide Hymns, Neon Cartography"
