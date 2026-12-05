@timeframe
Feature: Choosing a timeframe
  One selected window drives every page. Both selectors show it, and it
  survives a reload in this tab.

  Background:
    Given I am signed in as "john"
    And I open the "/movies" page

  Scenario: Show of the Month ranks only whole months
    Given today is the 15th of the month
    When I open the "/show-of-the-month" page
    Then only whole months have a show

  Scenario: A timeframe without a whole month has no show of the month
    Given today is the 15th of the month
    When I reload the page
    And I open the side navigation
    And I choose the "Current Month" timeframe
    And I open the "/show-of-the-month" page
    Then the page heading contains "No Show of the Month Data"
    And the page says "Only whole months are ranked"

  Scenario: Switching to last month re-runs the page for that window
    Then the page heading contains "You Watched 14 Movies"
    When I open the side navigation
    And I choose the "Last Month" timeframe
    Then the timeframe selector shows "Last Month"
    And the page heading contains "You Watched 2 Movies"
    When I reload the page
    Then the timeframe selector in the side navigation shows "Last Month"
    And the page heading contains "You Watched 2 Movies"

  Scenario: The daily activity chart is dated across the timeframe
    When I open the "/minutes-per-day" page
    Then the daily chart's axis shows months and years
    When I open the side navigation
    And I choose the "Last Month" timeframe
    Then the daily chart's axis runs through last month from its first day

  Scenario: Changing the timeframe loads the other pages' data in the background
    Given I am recording the data requests
    When I open the side navigation
    And I choose the "Last Month" timeframe
    Then the audio, live TV and show-of-the-month data for last month is requested without opening those pages

  Scenario: The page on screen gets its data before the other pages are loaded
    Given I am recording the data requests
    When I open the side navigation
    And I choose the "Last Month" timeframe
    Then the other pages' data for last month is requested only after the page on screen has its own

  Scenario: Switching back restores the full window without reloading data
    When I open the side navigation
    And I choose the "Last Month" timeframe
    And I choose the "Last 12 Months" timeframe
    Then the page heading contains "You Watched 14 Movies"

  Scenario: Every page says which timeframe it covers
    Then the page says it covers "Last 12 Months · Nov 15, 2025 – Nov 15, 2026"
    And the page heading is described by "Last 12 Months · Nov 15, 2025 – Nov 15, 2026"
    When I open the side navigation
    And I choose the "Last Month" timeframe
    Then the page says it covers "Last Month · Oct 1 – 31, 2026"

  Scenario: The summary says it once, in its own card
    When I open the "/summary" page
    Then the page does not repeat the timeframe above its card

  Scenario: The activity calendar follows the timeframe
    When I open the "/punch-card" page
    And I open the side navigation
    And I choose the "Last Month" timeframe
    Then the calendar marks only days from last month

  Scenario: A year without plays has no calendar and no holidays
    When I open the side navigation
    And I choose the oldest year
    And I open the "/punch-card" page
    Then the page heading contains "No Viewing Activity"
    When I open the "/holidays" page
    Then the page heading contains "No Holiday Viewing Data"

  @pacific
  Scenario: A calendar year draws only that year, west of Greenwich
    When I open the side navigation
    And I choose last year
    And I open the "/punch-card" page
    Then the calendar shows only last year

  Scenario: All Time starts at the first recorded play
    When I open the side navigation
    And I choose the "All Time" timeframe
    Then the timeframe selector shows "All Time"
    And the selector says it runs since my first play
    And the page heading contains "You Watched 14 Movies"

  Scenario: The daily chart for All Time starts at the first play
    When I open the "/minutes-per-day" page
    And I open the side navigation
    And I choose the "All Time" timeframe
    Then the daily chart's axis starts at my first play

  Scenario: The activity calendar for All Time starts in the year of the first play
    When I open the "/punch-card" page
    And I open the side navigation
    And I choose the "All Time" timeframe
    Then the calendar starts in the year of my first play

  Scenario: A timeframe that starts before the history says when it begins
    When I open the side navigation
    Then the selector says my history starts at my first play
    When I choose the "All Time" timeframe
    Then the selector does not mention when my history starts

