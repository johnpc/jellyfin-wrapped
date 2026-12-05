# PR #105 — background reload after a timeframe change

Driver: `~/playwright-epim/jw105_compare.mjs` (signs in through the form, changes the timeframe from the side navigation, records every `/api/playback-report` request and response, walks the next pages, switches the window again, signs out).

## Fake Jellyfin, john, timeframe change on Top 10 → Last Month
| | main | PR (author's commit) |
|---|---|---|
| playback-report requests during sign-in | 18 | 18 |
| requests after the change | 2 | 17 |
| requests when opening the next 4 pages | 1, 1, 0, 1 | 0, 0, 0, 0 |
| requests after signing out | 0 | 0 |

## Real Jellyfin 12.4.0, john, on the Music page, change to Full Year 2025 (backend restarted before each run)
| | main | PR (author's commit) | PR + fix 8f3696b |
|---|---|---|---|
| Music page shows its new data after | 153 ms | 2 862 ms | 128 ms |
| playback-report / `/Items` requests after the change | 1 / 5 | 17 / 264 | 17 / 264 |
| background traffic settles after | 0.4 s | 41.8 s | 33.2 s |
| opening Music Videos, Favorite Actors, Directors, Genres next | 1 req, 2 req (8.0 s), 0, 0 | 0, 0, 0, 0 (all ≤ 51 ms) | 0, 0, 0, 0 (all ≤ 51 ms) |

Timeline on the fake after the change, PR + fix (ms after the click, request→response):
```
250→263  SELECT ROWID, * FROM PlaybackActivity ... ItemType = 'Movie'   (the page on screen)
266→269  warmup query 1
266→270  warmup query 2
...
```
Author's commit: all 17 at 252→265.
