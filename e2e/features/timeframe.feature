@timeframe
Feature: Choosing a timeframe
  One selected window drives every page. Both selectors show it, and it
  survives a reload in this tab.

  Background:
    Given I am signed in as "john"
    And I open the "/movies" page

  Scenario: Switching to last month re-runs the page for that window
    Then the page heading contains "You Watched 14 Movies"
    When I open the side navigation
    And I choose the "Last Month" timeframe
    Then the timeframe selector shows "Last Month"
    And the page heading contains "You Watched 2 Movies"
    When I reload the page
    Then the timeframe selector in the side navigation shows "Last Month"
    And the page heading contains "You Watched 2 Movies"

  Scenario: Switching back restores the full window without reloading data
    When I open the side navigation
    And I choose the "Last Month" timeframe
    And I choose the "Last 12 Months" timeframe
    Then the page heading contains "You Watched 14 Movies"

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
