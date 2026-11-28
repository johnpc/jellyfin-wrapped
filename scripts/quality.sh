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
! grep -rniE 'jellyfin\.jpc\.io|getthejelly|192\.168\.' src e2e >/dev/null
step "build"
npx vite build
if [ "$FAST" = 0 ]; then
  step "acceptance (Gherkin via Playwright over the fake Jellyfin, retries: 0)"
  npm run --silent build --prefix server
  npx playwright test
fi
printf '\nAll quality gates passed.\n'
