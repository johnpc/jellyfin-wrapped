# fake-jellyfin

A hermetic stand-in for a Jellyfin server (plus the Playback Reporting plugin) so e2e runs
never touch a real server. Node ESM, stdlib only, deterministic: the same catalog and the
same 110 plays every run. "Today" is fixed in `clock.mjs` (15 November 2026), and the e2e
suite pins the browser to the same date, so every page shows the same numbers on any real date.

## Run

```sh
node e2e/fixtures/fake-jellyfin/server.mjs --port 8196   # or FAKE_JELLYFIN_PORT=8196
# prints: fake-jellyfin listening on http://127.0.0.1:8196
```

Binds to 127.0.0.1 (override with `FAKE_JELLYFIN_HOST`). `FAKE_JELLYFIN_VERBOSE=1` logs
every request. Serves CORS (`*`) for the Vite dev server on `127.0.0.1:5174` / `localhost:5174`.
Note: Vite 7 may bind `localhost` to `[::1]` only; start it with `--host 127.0.0.1`.

## Users, tokens, admin key

| Login               | Id       | Role  | Plays                                                 |
| ------------------- | -------- | ----- | ----------------------------------------------------- |
| `john` / `wrapped`  | `1` x 32 | admin | 110                                                   |
| `casey` / `wrapped` | `2` x 32 | user  | 0                                                     |
| `empty` / `wrapped` | `3` x 32 | user  | 0                                                     |
| `mia` / `wrapped`   | `4` x 32 | user  | movies only; sees only the Movies and Music libraries |

- Each login issues a fresh token `tok-<user>-<deviceId>-<n>`; a new login from the same
  `DeviceId` invalidates that device's earlier token (Jellyfin behaviour). Wrong password: 401.
- `tok-john-static` is always valid for john (pre-seed `localStorage.jellyfinAuthToken`).
- `fake-admin-key` is the admin API key: run the real backend with
  `JELLYFIN_SERVER_URL=http://127.0.0.1:8196 JELLYFIN_API_KEY=fake-admin-key`.
- Any other token: 401 on every authenticated endpoint. Images are public, as in Jellyfin.

## Endpoints

`GET /System/Info/Public`, `POST /Users/AuthenticateByName`, `POST /Sessions/Logout` (the token stops working), `GET /Users/Me`, `GET /Plugins`
(Playback Reporting, Active), `GET /UserViews` (the user's libraries by type), `GET /Items` (ids / includeItemTypes / parentId+recursive /
filters=IsPlayed / minDateLastSaved / sortBy=DateCreated), `GET /Items/{id}` and
`GET /Users/{userId}/Items/{id}`, `GET /Items/{id}/Images/Primary` (SVG; 404 for art-less
tracks), `POST /user_usage_stats/submit_custom_query` (admin only; exactly the backend's
two bulk queries, anything else is a 400 with "only the backend's bulk queries are supported").

## What each page gets (john)

- Movies: 14 (one from 1972 for Oldest Movie, one with ProductionYear 0, several rated >= 8
  for Critically Acclaimed, Harbor Lights played twice with PlayDuration above its runtime).
- Shows: Northbound (8/8 watched), Kitchen Table Science (4/8, unfinished), The Lighthouse
  Shift (1/6, added this month). Episode -> "Season n" -> Series parent chain, plays spread
  across all 12 months for Show of the Month. Actors are shared across titles.
  Movies also credit a director, a writer, a guest star, and an actor who directs.
- Music: 2 artists, 2 albums (with art), 8 tracks (60 plays; only "Signal Fires" has its own
  art, "Last Transit" has year 0). 2 music videos, 1 TV channel ("Fake News 24"), 1 playlist.
- New This Year: Quiet Signal, Last Train to Marrow, The Lighthouse Shift (DateCreated = 1st
  of the current month). Holidays: plays on the most recent Dec 24/25, Oct 31 and Feb 14 before today.
- Robustness rows: one negative PlayDuration, one play of a deleted item (`deadbeef...`).

## Rules

Keep it deterministic (no `Math.random`, no other `new Date()`), and never paste content,
ids or names from a real server into it. Modules: `server.mjs` (routing/auth), `catalog.mjs`
(items/users), `plays.mjs` (PlaybackActivity rows), `images.mjs` (SVG), `sql.mjs` (queries).
