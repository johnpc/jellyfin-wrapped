@music
Feature: Music review
  Tracks without their own artwork show their album's art, and a missing
  release year is left out instead of printed as 0.

  Scenario: Album art and years
    Given I am signed in as "john"
    When I open the "/audio" page
    Then the page heading contains "You Listened to 8 Songs"
    And every image on the page has loaded
    And there are 8 loaded images on the page
    And the page does not show a bare "0" line
