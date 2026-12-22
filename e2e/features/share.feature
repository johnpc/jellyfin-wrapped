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
      | /books         | wrapped-books.png          |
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

  Scenario: The Summary page downloads every page's image in one zip
    When I open the "/summary" page
    And I download all images
    Then a zip named "wrapped-john-last-12-months.zip" is downloaded
    And the zip holds a 720 by 1280 PNG for every page in the story, in order
    And every image in the zip was drawn from a card
    And every image in the zip is filled to its edges
    And no word in the image is broken across lines
    And no page error was logged

  Scenario: Pages with nothing to show are left out of the zip
    Given I open the sign-in page
    When I sign in as "casey" with password "wrapped"
    Then I see the loading screen finish
    When I open the "/summary" page
    And I download all images
    Then a zip named "wrapped-casey-last-12-months.zip" is downloaded
    And the zip holds only "01-new-this-year.png, 02-summary.png"
    And every image in the zip is filled to its edges

  Scenario: The zip skips pages for libraries the user cannot see
    Given I open the sign-in page
    When I sign in as "mia" with password "wrapped"
    Then I see the loading screen finish
    When I open the "/summary" page
    And I download all images
    Then a zip named "wrapped-mia-last-12-months.zip" is downloaded
    And the zip has no image of "shows, oldest-show, tv, music-videos"

  Scenario: The download says when a page's data could not be loaded
    Given the library's new titles cannot be loaded
    When I open the "/summary" page
    And I download all images
    Then a zip named "wrapped-john-last-12-months.zip" is downloaded
    And the zip has no image of "new-this-year"
    And the download says that pages may be missing

  Scenario: Cancelling stops the download, and it can be started again
    Given posters never finish loading
    When I open the "/summary" page
    And I start downloading all images
    And I cancel the download
    Then nothing was downloaded
    When posters load again
    And I download all images
    Then a zip named "wrapped-john-last-12-months.zip" is downloaded
    And only one file was downloaded
