# Contributing

Thanks for helping. This page covers what review will ask for, so your first pull request
can go straight in. The full working rules are in [AGENTS.md](AGENTS.md), written for
people and coding agents alike, and [TESTING.md](TESTING.md) shows how to write the tests.

## Before you start

- For anything bigger than a small fix, open an issue first so the approach can be agreed
  before you build it.
- Branch from the latest `main`. A branch based on an older `main` has to be tested again
  against the current one before it can be merged.

## Pull requests

- **One change per pull request**, with a conventional title: `feat:`, `fix:`, `perf:`,
  `test:`, `docs:`, `chore:`.
- **Describe it for the reviewer**: what changed and why, how you tested it, and anything
  that now behaves differently (settings, storage, requests to the server).
- **Show it.** For anything visible, add a before/after screenshot.

## Tests first

- Every change comes with tests that **fail without it**. Say so in the description.
- The acceptance suite runs against the repo's fake Jellyfin, **never a real server**. If a
  page needs new data, add it to the fake (`e2e/fixtures/fake-jellyfin/`), deterministically.
- **No flaky tests.** No retries, no sleeps, no skips. Wait on a real condition. See
  [TESTING.md](TESTING.md).
- **Fix the cause, not the test.** If a test fails for a reason outside your change (the
  date, a port, the machine's speed), fix that reason instead of making the test tolerate it.

## Quality gate

Run `npm run quality` before pushing. CI runs the same script, and the pre-commit hook
runs its fast version (everything but the browser suite). Don't weaken a gate to get
green: fix the code.

## Structure

- Multi-step behaviour is a state machine under `src/state/`, with a row in
  `docs/state-machines.md`.
- Server reads go through TanStack Query, and data another page already loads is read
  from its cache rather than fetched again.
- Small files, no `any`, client state in a Context + hook + provider.

[AGENTS.md](AGENTS.md) explains each of these.

## Reporting a problem

Include:

- the Jellyfin version, and the Playback Reporting plugin version
- **server mode** (the backend holds the API key) or **direct mode** (the key is in the browser)
- the browser and device
- the steps to reproduce, what you expected and what happened
- the browser console's errors, if any

**Never paste an API key, a token, a password or your server's address.** Replace them
with `<redacted>`.

## License

Contributions are accepted under the project's [MIT License](LICENSE).
