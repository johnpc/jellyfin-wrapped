@story
Feature: The wrapped story
  Pages follow one fixed order. Previous/Next, the side navigation and the arrow
  keys all agree on it, and every page renders its content.

  Background:
    Given I am signed in as "john"

  Scenario: Posters far down a page wait until I scroll to them
    Given cards are spaced far apart, as in a long list
    When I open the "/movies" page and watch which posters it requests
    Then the first poster has loaded
    And only some of the 14 posters have been requested
    When I scroll past every image on the page
    Then all 14 posters have been requested
    And every image on the page has loaded

  Scenario Outline: Every page renders with its heading
    When I open the "<path>" page
    Then the page heading contains "<heading>"
    And every image on the page has loaded

    Examples:
      | path                  | heading                                 |
      | /TopTen               | Your Top 10                             |
      | /first-watched        | Where It Started                        |
      | /movies               | You Watched 14 Movies                   |
      | /shows                | You Watched 3 Shows                     |
      | /audio                | You Listened to 8 Songs                 |
      | /music-videos         | You Listened to 2 Music Videos          |
      | /actors               | Your Favorite Actors                    |
      | /directors            | Your Favorite Directors                 |
      | /genres               | Your Top Genre                          |
      | /tv                   | You Watched 1 Live TV Channels          |
      | /critically-acclaimed | Critically Acclaimed Content You Watched |
      | /oldest-movie         | Oldest Movie You Watched                |
      | /oldest-show          | Oldest Show You Watched                 |
      | /new-this-year        | New This Year                           |
      | /holidays             | What You Watched on Holidays            |
      | /minutes-per-day      | Your Viewing Activity                   |
      | /show-of-the-month    | Your Top Show Each Month                |
      | /unfinished-shows     | Shows You Started But Haven't Finished  |
      | /device-stats         | Your Viewing Devices                    |
      | /punch-card           | Your Viewing Activity                   |
      | /summary              | Your summary                            |

  Scenario: The activity calendar can be read
    When I open the "/punch-card" page
    Then the calendar subtitle and labels stand out from their card
    And a busy day's tooltip can be read

  @phone
  Scenario: The calendar month labels do not run together on a phone
    When I open the "/punch-card" page
    Then the calendar month labels keep apart

  Scenario: Next and Previous walk the whole story in order
    When I open the "/TopTen" page
    Then the story has no "Previous" button
    When I click "Next" through every page of the story
    Then I am on the last page of the story
    And the story offers "Start Over" instead of "Next"
    When I click "Previous" through every page of the story
    Then I am on the "/TopTen" page

  Scenario: Arrow keys move through the story
    When I open the "/movies" page
    And I press "ArrowRight"
    Then I am on the "/shows" page
    When I press "ArrowLeft"
    Then I am on the "/movies" page

  Scenario: Arrow keys do nothing while typing
    When I open the "/configure" page
    And I type "ArrowRight" into the username field
    Then I am on the "/configure" page

  @phone
  Scenario: The story works on a phone
    When I open the "/TopTen" page
    Then the page heading contains "Your Top 10"
    And the story navigation is docked to the bottom of the screen
    When I click "Next"
    Then I am on the "/first-watched" page

  Scenario: Favorite Actors counts only performances
    When I open the "/actors" page
    Then "Ada Quill" is a favorite actor, counted 5 times
    And "Pia Sorel" is a favorite actor, counted 2 times
    And "Mara Vell" is not a favorite actor
    And "Otto Brandt" is not a favorite actor

  Scenario: Favorite Directors counts only direction
    When I open the "/directors" page
    Then "Mara Vell" is a favorite director, counted 3 times
    And "Ada Quill" is not a favorite director
    And "Otto Brandt" is not a favorite director

  Scenario Outline: Every word on a card can be read
    When I open the "<path>" page
    Then every text on the first card stands out from the card

    Examples:
      | path       |
      | /movies    |
      | /actors    |
      | /directors |
