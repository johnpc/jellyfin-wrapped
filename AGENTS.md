# Jellyfin Wrapped — working agreement for people and agents

Jellyfin Wrapped is a "year in review" for a Jellyfin server: a React single-page app
(Vite, TypeScript strict, TanStack Query, Radix Themes + stitches, Tailwind v4) and a small
Node backend (`server/`) that keeps the admin API key off the browser. Read this before
changing anything.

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
  `resetQueries`.
- **The query layer is React-free** (`src/lib/queries/`). It reaches the signed-in client
  through `src/lib/jellyfin-api.ts`, which the `SessionProvider` registers; a 401 anywhere
  flips the Session machine to `signedOut(expired)` and `RequireSession` returns the user to
  the sign-in form with a reason.
- **One story order** (`src/state/story.ts`) drives Previous/Next, the side navigation and
  the arrow keys. Never hard-code a next page in a component.
- **Small files, no `any`, explicit return types where the shape is not obvious.**
  Conventional commits, one commit per change, husky runs the gate on commit.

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
`casey`/`wrapped` (no plays); token `tok-john-static` pre-seeds a session; the backend's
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
```
