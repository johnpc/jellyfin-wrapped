@books
Feature: Books review
  Audiobooks listened to in the timeframe, most listened first. A book split into
  chapter files counts once, with the time of every part added up.

  Scenario: The books page adds up each book's parts
    Given I am signed in as "john"
    When I open the "/books" page
    Then the page heading contains "You Listened to 2 Books"
    And the page says "10 hours of audiobooks"
    And the books are "Salt and Starlight, The Lantern Keeper"
    And the first book says "Listened: 7 hours 30 minutes"
    And the first book says "3 parts played"
    And every image on the page has loaded

  Scenario: The books page shares its own card
    Given I am signed in as "john"
    When I open the "/books" page
    And I tap the Share button
    Then the share preview shows a 9:16 image
    And the image was drawn from the "You Listened to 2 Books" card

  Scenario: Someone with no audiobook plays sees an empty page
    Given I open the sign-in page
    When I sign in as "casey" with password "wrapped"
    Then I see the loading screen finish
    When I open the "/books" page
    Then the page heading contains "No Books Listened To"
