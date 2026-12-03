@sign-in
Feature: Signing in to a Jellyfin server
  The sign-in form explains what went wrong and the session survives reloads,
  while a revoked token sends the user back to the form with a reason.

  Scenario: A wrong password is explained on the form
    Given I open the sign-in page
    When I sign in as "john" with password "nope"
    Then the form shows the error "Incorrect username or password."
    And no browser alert was shown
    And I am still on the sign-in page

  Scenario: An unreachable server is explained on the form
    Given the Jellyfin server is unreachable
    And I open the sign-in page
    When I sign in as "john" with password "wrapped"
    Then the form shows the error "Could not reach the server. Check the URL."

  Scenario: Signing in loads every page up front and opens the Top 10
    Given I open the sign-in page
    When I sign in as "john" with password "wrapped"
    Then I see the loading screen finish
    And I am on the "/TopTen" page
    And the page heading contains "Your Top 10"

  Scenario: The session survives a reload
    Given I am signed in as "john"
    When I open the "/movies" page
    And I reload the page
    Then the page heading contains "You Watched 14 Movies"

  Scenario: Remember me is off until I tick it
    Given I open the sign-in page
    Then "Remember me" is not ticked

  Scenario: Without Remember me, another tab asks me to sign in again
    Given I open the sign-in page
    When I sign in as "john" with password "wrapped"
    Then I see the loading screen finish
    When I open the app in another tab
    Then the other tab asks me to sign in

  Scenario: With Remember me, another tab is already signed in
    Given I open the sign-in page
    And I tick "Remember me"
    When I sign in as "john" with password "wrapped"
    Then I see the loading screen finish
    When I open the app in another tab
    Then the other tab shows my Top 10

  Scenario: Without Remember me, signing in on another tab keeps this tab signed in
    Given I open the sign-in page
    When I sign in as "john" with password "wrapped"
    Then I see the loading screen finish
    When I open the app in another tab
    And I sign in as "john" with password "wrapped" on the other tab
    Then this browser's sign-in is still accepted

  Scenario: Signing in on a second browser keeps the first one signed in
    Given I open the sign-in page
    When I sign in as "john" with password "wrapped"
    Then I see the loading screen finish
    When "john" signs in on a second browser
    Then this browser's sign-in is still accepted

  Scenario: A revoked token sends me back to sign in with a reason
    Given I am signed in as "john"
    And my stored token has been revoked
    When I open the "/movies" page
    Then I am on the "/configure" page
    And the form shows the status "Your session expired. Sign in again to continue."

  Scenario: Signing out forgets the token
    Given I am signed in as "john"
    And I open the "/TopTen" page
    When I open the side navigation
    And I click "Sign out"
    Then I am on the "/configure" page
    And no session token is stored

  Scenario: Signing out ends the session this app signed in to
    Given I open the sign-in page
    When I sign in as "john" with password "wrapped"
    Then I see the loading screen finish
    When I note my session token
    And I open the side navigation
    And I click "Sign out"
    Then the server no longer accepts that token

  Scenario: Signing out of a session it did not start leaves the token working
    Given I am signed in as "john"
    And I open the "/TopTen" page
    When I note my session token
    And I open the side navigation
    And I click "Sign out"
    Then I am on the "/configure" page
    And the server still accepts that token

  Scenario: The first pages are ready when loading finishes
    Given I am signed in as "john"
    When I open the "/loading" page
    Then I see the loading screen finish
    And the first two pages open without asking for more data

  Scenario: Every word on the sign-in form can be read
    Given I open the sign-in page
    Then every text on the sign-in form stands out from the card
