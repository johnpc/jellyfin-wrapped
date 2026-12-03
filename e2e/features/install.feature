@install
Feature: Installing the app
  The app can be installed on a phone or desktop and then opens without a network.
  Only the app itself is kept for that, never keys, tokens or playback data.

  Scenario: The browser is told how to install the app
    When I open the sign-in page
    Then the manifest describes a standalone app called "Jellyfin Wrapped"
    And every icon in the manifest loads at its declared size
    And the Apple home screen icon loads

  Scenario: The app opens without a network
    Given I open the sign-in page
    And the app is ready to work offline
    When the network goes away
    And I reload the page
    Then the sign-in form is shown

  Scenario: Opening another file does not replace the page kept for offline use
    Given I open the sign-in page
    And the app is ready to work offline
    When I open the "/vite.svg" page
    And the network goes away
    And I open the "/configure" page
    Then the sign-in form is shown

  Scenario: Only the app's page and built files are kept
    Given I am signed in as "john"
    And the app is ready to work offline
    When I open the "/movies" page
    Then the page heading contains "You Watched 14 Movies"
    And only the app's page and built files are cached

  Scenario: A cache left by an earlier version is removed
    Given an earlier version of the app left a cache behind
    When I open the sign-in page
    Then the earlier cache is removed
    And caches belonging to anything else remain
