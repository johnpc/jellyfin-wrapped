@a11y
Feature: Keyboard and screen reader navigation
  The story can be used without a mouse, and each page change is announced.

  Background:
    Given I am signed in as "john"

  Scenario: A skip link is the first thing Tab reaches
    When I open the "/movies" page
    And the page content is shown
    And I press the Tab key
    Then the focus is on the "Skip to content" link
    And the skip link's text can be read
    When I press the Enter key
    Then the focus is on the page content

  Scenario: Tab does not stop on the closed menu
    When I open the "/movies" page
    Then Tab never reaches a page of the closed menu

  Scenario: The open menu can be used with the keyboard
    When I open the "/movies" page
    And I open the side navigation
    And I tab to "Music" and press Enter
    Then I am on the "/audio" page

  Scenario: Each page names the browser tab
    When I open the "/movies" page
    Then the browser tab is titled "Movies · Jellyfin Wrapped"
    When I click "Next"
    Then the browser tab is titled "TV Shows · Jellyfin Wrapped"

  Scenario: Moving to another page is announced and the keyboard stays in the page
    When I open the "/movies" page
    And I click "Next"
    Then the screen reader is told "TV Shows"
    And the focus is on the page content
