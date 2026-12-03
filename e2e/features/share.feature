@share
Feature: Share a page as an image
  Every page with content can be shared as a portrait image. The image is rendered
  first and shown in a preview; it is shared or saved on a second tap.

  Background:
    Given I am signed in as "john"

  Scenario Outline: A page renders a 9:16 image and saves it
    When I open the "<path>" page
    And I tap the Share button
    Then the share preview shows a 9:16 image
    When I save the shared image
    Then a PNG named "<file>" is downloaded
    And no page error was logged

    Examples:
      | path           | file                       |
      | /TopTen        | wrapped-TopTen.png         |
      | /movies        | wrapped-movies.png         |
      | /new-this-year | wrapped-new-this-year.png  |
      | /punch-card    | wrapped-punch-card.png     |
      | /summary       | wrapped-summary.png        |

  Scenario: New This Year shares its own card, not a squeezed copy of the page
    When I open the "/new-this-year" page
    And I tap the Share button
    Then the share preview shows a 9:16 image
    And the image was drawn from the "New This Year" card
    And no word in the image is broken across lines

  Scenario: Favorite Directors shares its own card
    When I open the "/directors" page
    And I tap the Share button
    Then the share preview shows a 9:16 image
    And the image was drawn from the "Your Favorite Directors" card

  Scenario: The preview closes and the page can be shared again
    When I open the "/audio" page
    And I tap the Share button
    Then the share preview shows a 9:16 image
    When I close the share preview
    And I tap the Share button
    Then the share preview shows a 9:16 image

  Scenario: The loading screen has nothing to share
    When I open the "/loading" page
    Then there is no Share button

  @phone
  Scenario: The summary image is full size on a phone
    When I open the "/summary" page
    And I tap the Share button
    Then the share image is 720 by 1280 pixels
