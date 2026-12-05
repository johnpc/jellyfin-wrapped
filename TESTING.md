# Testing

Two layers, both run by `npm run quality` and by CI:

| Layer      | Tool                                  | For                                                        |
| ---------- | ------------------------------------- | ---------------------------------------------------------- |
| Unit       | Vitest + Testing Library (jsdom)      | pure logic: state machines, rankings, storage rules, hooks |
| Acceptance | Playwright + playwright-bdd (Gherkin) | behaviour in a real browser, on the production build       |

Put a rule in a pure function and unit-test it. Use a scenario for what only a browser
shows: navigation, storage across tabs, what is on screen, what reaches the server.

## Running

```sh
npm run quality                 # everything CI runs
npm run e2e                     # build app + backend, generate specs, run every scenario
E2E_VIDEO=1 npm run e2e         # keep a video and screenshots of every scenario

# Iterating on a few scenarios (after changing the app, rebuild it first):
npm run build && npx bddgen
npx playwright test -g "Escape closes the menu"     # by scenario name
npx playwright test --grep @sign-in                 # by feature tag
npx playwright test --project phone                 # the @phone scenarios (390 px wide)
npx playwright show-trace test-results/<scenario>/trace.zip   # after a failure
```

Playwright starts the fake Jellyfin (8196), the backend (3100) and `vite preview` (5174).
If a port is taken, set `E2E_FAKE_PORT`, `E2E_BACKEND_PORT` or `E2E_APP_PORT`. The fake
refuses to start on a port something else answers on, so a run never talks to a real
Jellyfin by accident.

## What the scenarios run against

- **The fake Jellyfin** (`e2e/fixtures/fake-jellyfin/`): a deterministic library and plays.
  Users `john`/`wrapped` (admin, has data), `casey`/`wrapped` (no plays), `mia`/`wrapped` (movies only, and only Movies and Music
  libraries); the token
  `tok-john-static` is always valid. Its README lists the data and endpoints. Need
  something new? Add it there, deterministically, and to the README.
- **A fixed today**: `NOW` in `e2e/fixtures/fake-jellyfin/clock.mjs` (15 November 2026,
  noon). The fake anchors its plays to it, every page's browser clock starts there and
  keeps running, and steps import `NOW` instead of calling `new Date()`. Every run sees
  the same calendar on any real date.
- **The real backend** and the **production build**, so what passes is what ships.

## Writing a scenario

1. Find the feature file for the area (`e2e/features/<area>.feature`). A new file needs a
   new entry in the CI matrix in `.github/workflows/ci.yml`, or CI never runs it.
2. Write the scenario in plain words, as the user sees it, before the code.
3. Reuse steps from `e2e/steps/` where they fit. New steps go in the file for their area.
4. **Watch it fail** on `main` for the right reason, then make it pass.

Useful pieces:

| Piece                                        | Where                   | Use                                                     |
| -------------------------------------------- | ----------------------- | ------------------------------------------------------- |
| `Given I am signed in as "john"`             | `session.steps.ts`      | seeds a session without the sign-in form                |
| `When I sign in as "john" with password ...` | `session.steps.ts`      | the real form, when the sign-in itself matters          |
| `world` (per scenario)                       | `fixtures.ts`           | carry a value between steps (another tab, a token)      |
| `contrasts(page, selector)`                  | `readability.steps.ts`  | WCAG contrast of text against what is behind it         |
| `textUnderMenu(page)`                        | `readability.steps.ts`  | text covered by the floating menu button                |
| `page.request` to `FAKE_JELLYFIN`            | e.g. `session.steps.ts` | ask the server directly (is this token still accepted?) |
| `page.on("request", ...)`                    | e.g. `images.steps.ts`  | count or inspect what the page asks for                 |

## Waiting without sleeping

`retries: 0` and no sleeps: a scenario that passes only sometimes has a race, and the race
gets fixed. Wait on something real:

- `await expect(locator).toHaveText(...)`, `toBeVisible()`, `toHaveURL(...)`: these retry.
- `await expect.poll(() => value).toBe(...)` for anything else.
- `data-phase` on the loading page, `data-story-keys` on `<html>` once the arrow keys
  work for the current page.
- For "has stopped moving", measure **time**, not animation frames: headless browsers
  draw at very different rates (see `settled` in `readability.steps.ts`).
- An animated element (the side menu slides in) is ready when it is where it ends up, e.g.
  `expect.poll(() => box.x).toBe(0)`.

## Things that have caught people out

- **`page.goto` reloads the app** and empties the query cache. To measure requests the way a
  person makes them, move around inside the app (Next, the arrow keys, the menu).
- **The arrow keys do nothing while an input has focus**, by design. Blur it first.
- **Tabs share `localStorage` but not `sessionStorage`.** Test storage behaviour with a
  second page in the same context (`page.context().newPage()`), and another machine with
  `browser.newContext()`.
- **A test-only setting** (a higher rate limit, a longer timeout) needs evidence that real
  use doesn't hit the same limit. Measure it, and say so in the pull request.
- **Text without its own colour** inherits it from far up the page. A new card, form or
  panel that sets a background needs a contrast check (`contrasts`).
