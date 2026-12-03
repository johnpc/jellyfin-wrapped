// The suite's "today". The fake's library and plays, the browser's clock
// (e2e/steps/fixtures.ts) and the steps all read this one date, so every run sees the
// same calendar whatever the real date is. Mid-month at noon, clear of month and day edges.
export const NOW = new Date(2026, 10, 15, 12, 0, 0);
