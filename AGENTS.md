# Jellyfin Wrapped — working agreement for people and agents

Jellyfin Wrapped is a "year in review" for a Jellyfin server: a React single-page app
(Vite, TypeScript strict, TanStack Query, Radix Themes + stitches, Tailwind v4) and a small
Node backend (`server/`) that keeps the admin API key off the browser. Read this before
changing anything. [CONTRIBUTING.md](CONTRIBUTING.md) is the short version for a first pull
request, and [TESTING.md](TESTING.md) shows how to write and debug the tests.

## How we work

- **Explicit state.** Every multi-step behaviour is a discriminated union with one owner
  and a pure, tested transition function under `src/state/`. Booleans are derived from a
  state, never assigned next to it. The catalog is `docs/state-machines.md`;
  `scripts/check-state-machines.mjs` fails the build when a row's owner/tests are missing,
  an `explicit` owner lacks its `@stateMachine('<name>')` marker, or a file grows three or
  more `useState` calls without being catalogued. Add a row when you add a machine.
- **Context + hook + provider** for client state (`src/features/<name>/`): `*Provider.tsx`
  owns the machine, `use*.ts` reads it, components only render.
- **TanStack Query for every server read** (`src/hooks/queries/`). Query keys include the
  timeframe id (`useTimeframeKey()`), so data is cached per window and nothing calls
  `resetQueries`. Data that several pages build on (the watched movies and shows) has one
  query definition (`catalogQueries.ts`). Other queries read it with `ensureQueryData` and
  never call `listMovies()` / `listShows()` again (#98).
- **The query layer is React-free** (`src/lib/queries/`). It reaches the signed-in client
  through `src/lib/jellyfin-api.ts`, which the `SessionProvider` registers; a 401 anywhere
  flips the Session machine to `signedOut(expired)` and `RequireSession` returns the user to
  the sign-in form with a reason.
- **One story order** (`src/state/story.ts`) drives Previous/Next, the side navigation and
  the arrow keys. Never hard-code a next page in a component.
- **Small files, no `any`, explicit return types where the shape is not obvious.**
  Conventional commits, one commit per change, husky runs the gate on commit.
- **Fix the cause, never the symptom.** When a test fails for a reason outside the change
  (the date, a port, the machine's speed), fix that reason. Don't make the test tolerate
  it. The suite has a fixed today because a scenario once broke on the first of a month
  (#88, then #89).
- **What must agree is stored together.** Jellyfin revokes a device's earlier token when it
  signs in again, so the device id lives wherever the sign-in lives: per tab without
  Remember me, on the device with it (#97). When you add something to storage, ask what
  else shares its scope.
- **Only end what we started.** Signing out ends the session on the server only for a
  token this app issued with a password (`issued`). A pasted token belongs to another
  Jellyfin app (#100).
- **Every text can be read.** Text that sets no colour inherits one from far up the page.
  A card, form or panel that sets a background also sets its text colour (`bg-card` comes
  with `text-card-foreground`), and new surfaces get a contrast scenario (#96, #99).

## Quality gates (`npm run quality`; CI runs the same script)

| Gate            | Rule                                                                                          |
| --------------- | --------------------------------------------------------------------------------------------- |
| Typecheck       | `tsc -b` over app, node and e2e configs, zero errors                                          |
| Lint            | eslint (typescript-eslint type-checked, react-hooks), zero findings                           |
| Format          | prettier clean                                                                                |
| Unit tests      | vitest; `src/state/**` at 100% lines/functions                                                |
| State machines  | `docs/state-machines.md` is live (see above)                                                  |
| No real content | `src/` and `e2e/` match nothing in `REAL_CONTENT_PATTERN` (a CI secret, kept out of the repo) |
| Build           | `vite build`                                                                                  |
| Acceptance      | every Gherkin scenario in `e2e/features/` passes on the production build (`vite preview`)     |

### There is no such thing as a flaky test

`retries: 0`, one worker, every scenario runs exactly once. A test that passes sometimes
has a race or a real bug, and either gets fixed. Wait on a real condition
(`expect(...).toHaveURL`, `expect.poll`, the `data-phase` / `data-story-keys` attributes
the app exposes for exactly this purpose), never on a sleep. Never add retries, skips,
quarantine lists or `continue-on-error` to make CI green.

### Honest, hermetic e2e

Scenarios run the real production build in a real browser against **the repo's own fake
Jellyfin** (`e2e/fixtures/fake-jellyfin/`, Node stdlib only, deterministic catalog and
plays) through the **real backend**. CI never touches a real Jellyfin server and the repo
never contains real library content. Users: `john`/`wrapped` (admin, data),
`casey`/`wrapped` (no plays), `mia`/`wrapped` (movies only, with only Movies and Music libraries); token `tok-john-static` pre-seeds a session; the backend's
admin key is `fake-admin-key`. If a page needs new data to test, add it to the fake's
catalog, deterministically.

```sh
npm run fixtures:serve      # fake Jellyfin on 127.0.0.1:8196
npm run e2e                 # builds server/, generates specs, runs Playwright (starts everything)
E2E_VIDEO=1 npm run e2e     # keep a video and screenshots of every scenario
npm run test:coverage       # unit tests for the state machines
npm run quality             # the whole gate
# Ports default to 8196 (fake), 3100 (backend), 5174 (app); override with
# E2E_FAKE_PORT / E2E_BACKEND_PORT / E2E_APP_PORT when one is taken. A run never reuses
# a server on the fake's port unless it is the fake; it stops with "port ... is taken".
# "Today" is fixed (e2e/fixtures/fake-jellyfin/clock.mjs) for the fake and the browser.
```

## Reviewing a pull request

A review drives the change in a browser, not only the diff. Each step is there because it
caught something the diff and green CI did not.

1. **Test it on today's `main`.** Merge the branch with current `main` (or update the
   branch) and run `npm run quality`. CI from an older base doesn't count.
2. **See the new tests fail** on `main` for the right reason, then pass on the branch.
3. **Drive both builds.** Run the production build of `main` and of the branch against the
   fake Jellyfin, and compare with a Playwright script: screenshots for anything visible,
   and numbers rather than impressions (contrast ratios, request counts, timings).
4. **Look at how it combines** with features merged around it. Most bugs found in review
   were two correct changes that disagreed (#84 + #91).
5. **Build the image** (`Dockerfile.frontend`) when Apache, the CSP or the entrypoint
   change. Check headers and console errors in a real browser against it.
6. **Fix what you find at its cause,** with a scenario that fails first. For a pull request
   from a fork, put the fix on a branch here on top of the author's commit, open a pull
   request with `Closes #N`, and merge it with a merge commit, so the author's commit lands
   unchanged.

Post one comment, “Automated review: Playwright test + judge verdict”, with: the verdict;
**How it was tested** (a table of checks and results, `main` vs the branch); before/after
images, pushed to the `review-evidence` branch under `prNN/` and linked by commit; and
**Judge verdict** with _Strengths_, _Non-blocking_ and _Pre-existing, not this PR_. Say
plainly what was not tested.

## Layout

```
src/state/            pure machines + tests (session, prefetch, timeframe, hiddenItems, pageView, story)
src/features/         React owners: session/, timeframe/, hidden/
src/hooks/            usePageView, usePrefetch, useStoryKeyboard, useItemImageUrl, queries/
src/components/       pages/, PageContainer (story nav), Navigation, ErrorState, EmptyState
src/lib/              jellyfin-api bridge, queries/ (SQL + SDK calls), timeframe bridge
server/               backend proxy (own tests: npm test --prefix server)
e2e/                  features/ (Gherkin), steps/, fixtures/fake-jellyfin/
docs/state-machines.md
CONTRIBUTING.md       first pull request: what review asks for
TESTING.md            writing, running and debugging the tests
```
