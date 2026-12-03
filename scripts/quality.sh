#!/usr/bin/env bash
# Every gate CI runs, in one script. The pre-commit hook runs it with --fast
# (no browser suite); CI runs it all. Fix the code, never the gate.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
FAST=0; [ "${1:-}" = "--fast" ] && FAST=1
step() { printf '\n=== %s ===\n' "$1"; }

step "typecheck (tsc -b: app, node, e2e)"
npx bddgen >/dev/null
npx tsc -b
step "lint (eslint, no any, type-checked)"
npx eslint .
step "format (prettier --check)"
npx prettier --check . >/dev/null
step "unit tests + state-machine coverage"
npx vitest run --coverage
step "state-machine catalog"
node scripts/check-state-machines.mjs
step "no real server content in the suite"
# The maintainer's server name, LAN addresses and credentials must never be in src/ or e2e/.
# They are listed in REAL_CONTENT_PATTERN (an extended regex: a CI secret, or your own
# environment) and never in this file: a list of secrets in a public repo publishes them.
# Only file names are printed, so a CI log never shows the secret either.
if [ -n "${REAL_CONTENT_PATTERN:-}" ]; then
  if found=$(grep -rliE -- "$REAL_CONTENT_PATTERN" src e2e); then
    printf 'Real server content in:\n%s\n' "$found" >&2
    exit 1
  fi
else
  echo "REAL_CONTENT_PATTERN is not set; skipped."
fi
step "build"
npx vite build
if [ "$FAST" = 0 ]; then
  step "acceptance (Gherkin via Playwright over the fake Jellyfin, retries: 0)"
  npm run --silent build --prefix server
  npx playwright test
fi
printf '\nAll quality gates passed.\n'
